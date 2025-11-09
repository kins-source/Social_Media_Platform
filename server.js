const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt'); // For password hashing
const jwt = require('jsonwebtoken'); // For user authentication

const app = express();
const port = 3000;

// --- CONFIGURATION & DATABASE CONNECTION ---

// IMPORTANT: Replace these with your actual PostgreSQL connection details
const pool = new Pool({
    user: 'db_user',
    host: 'localhost',
    database: 'connectovia_db',
    password: 'db_mypassword',
    port: 5432, 
});

// Middleware to check connection status
pool.on('connect', () => {
    console.log('Successfully connected to PostgreSQL database!');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

// JWT Secret Key (MUST be kept secure and strong)
const JWT_SECRET = 'your_super_secret_jwt_key_12345'; 

// --- MIDDLEWARE ---

// Enable Cross-Origin Resource Sharing (CORS) - important for frontend communication
const cors = require('cors');
app.use(cors());

// Body parsing middleware for JSON requests
app.use(express.json());

// Middleware to authenticate requests using JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Expects format 'Bearer TOKEN'

    if (token == null) {
        return res.status(401).json({ error: 'Authentication token required.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            // Token is invalid or expired
            return res.status(403).json({ error: 'Invalid or expired token.' });
        }
        // Attach the user information (user_id) to the request object
        req.user = user;
        next();
    });
};

// --- API ROUTES ---

// ----------------------------------------------------------------------
// 1. USER AUTHENTICATION & REGISTRATION
// ----------------------------------------------------------------------

/**
 * @route POST /api/register
 * @desc Register a new user
 */
app.post('/api/register', async (req, res) => {
    const { username, email, password, full_name } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields: username, email, and password.' });
    }

    try {
        // Hash the password before storing it
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        const result = await pool.query(
            'INSERT INTO users (username, email, password_hash, full_name) VALUES ($1, $2, $3, $4) RETURNING user_id, username, email',
            [username, email, passwordHash, full_name]
        );

        // Generate JWT token upon successful registration
        const user = result.rows[0];
        const token = jwt.sign({ user_id: user.user_id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({ 
            message: 'User registered successfully.',
            user: { id: user.user_id, username: user.username, email: user.email },
            token 
        });

    } catch (err) {
        // Handle unique constraint violation (username or email already exists)
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Username or email already exists.' });
        }
        console.error('Registration error:', err);
        res.status(500).json({ error: 'An error occurred during registration.' });
    }
});

/**
 * @route POST /api/login
 * @desc Log in a user and return a JWT
 */
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const userResult = await pool.query('SELECT user_id, username, password_hash FROM users WHERE email = $1', [email]);
        const user = userResult.rows[0];

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Compare submitted password with hashed password in database
        const match = await bcrypt.compare(password, user.password_hash);

        if (!match) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Passwords match! Generate JWT token
        const token = jwt.sign({ user_id: user.user_id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ 
            message: 'Login successful.',
            user: { id: user.user_id, username: user.username },
            token 
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'An error occurred during login.' });
    }
});


// ----------------------------------------------------------------------
// 2. POSTS MANAGEMENT (Protected routes)
// ----------------------------------------------------------------------

/**
 * @route POST /api/posts
 * @desc Create a new post. Requires authentication.
 */
app.post('/api/posts', authenticateToken, async (req, res) => {
    const { content, image_url, video_url, location } = req.body;
    const userId = req.user.user_id; 

    if (!content && !image_url && !video_url) {
        return res.status(400).json({ error: 'Post must contain text, an image, or a video.' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO posts (user_id, content, image_url, video_url, location) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [userId, content, image_url, video_url, location]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating post:', err);
        res.status(500).json({ error: 'Failed to create post.' });
    }
});

/**
 * @route GET /api/posts
 * @desc Get all posts (simulating a basic feed).
 */
app.get('/api/posts', async (req, res) => {
    try {
        // Fetch posts along with the username of the author, and count of likes/comments
        const query = `
            SELECT 
                p.post_id, 
                p.content, 
                p.image_url, 
                p.video_url, 
                p.location, 
                p.created_at, 
                u.user_id, 
                u.username,
                (SELECT COUNT(*) FROM likes WHERE post_id = p.post_id) AS likes_count,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.post_id) AS comments_count
            FROM posts p
            JOIN users u ON p.user_id = u.user_id
            ORDER BY p.created_at DESC;
        `;
        const result = await pool.query(query);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching posts:', err);
        res.status(500).json({ error: 'Failed to fetch posts.' });
    }
});


// ----------------------------------------------------------------------
// 3. COMMENTS MANAGEMENT (Protected routes)
// ----------------------------------------------------------------------

/**
 * @route GET /api/posts/:postId/comments
 * @desc Get all comments for a specific post.
 */
app.get('/api/posts/:postId/comments', async (req, res) => {
    const { postId } = req.params;

    try {
        const query = `
            SELECT c.comment_id, c.comment_text, c.created_at, u.username, u.user_id
            FROM comments c
            JOIN users u ON c.user_id = u.user_id
            WHERE c.post_id = $1
            ORDER BY c.created_at ASC;
        `;
        const result = await pool.query(query, [postId]);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching comments:', err);
        res.status(500).json({ error: 'Failed to fetch comments.' });
    }
});

/**
 * @route POST /api/posts/:postId/comments
 * @desc Add a comment to a post. Requires authentication.
 */
app.post('/api/posts/:postId/comments', authenticateToken, async (req, res) => {
    const { postId } = req.params;
    const { comment_text } = req.body;
    const userId = req.user.user_id;

    if (!comment_text) {
        return res.status(400).json({ error: 'Comment text cannot be empty.' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO comments (post_id, user_id, comment_text) VALUES ($1, $2, $3) RETURNING *',
            [postId, userId, comment_text]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error adding comment:', err);
        res.status(500).json({ error: 'Failed to add comment.' });
    }
});


// ----------------------------------------------------------------------
// 4. LIKES MANAGEMENT (Protected routes)
// ----------------------------------------------------------------------

/**
 * @route POST /api/posts/:postId/like
 * @desc Toggles the like status for a post. Requires authentication.
 */
app.post('/api/posts/:postId/like', authenticateToken, async (req, res) => {
    const { postId } = req.params;
    const userId = req.user.user_id;
    
    try {
        // Check if the user has already liked the post
        const checkQuery = 'SELECT * FROM likes WHERE user_id = $1 AND post_id = $2';
        const checkResult = await pool.query(checkQuery, [userId, postId]);

        if (checkResult.rows.length > 0) {
            // If liked, unlike (DELETE)
            await pool.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [userId, postId]);
            res.status(200).json({ message: 'Post unliked successfully.', liked: false });
        } else {
            // If not liked, like (INSERT)
            await pool.query('INSERT INTO likes (user_id, post_id) VALUES ($1, $2)', [userId, postId]);
            res.status(200).json({ message: 'Post liked successfully.', liked: true });
        }
    } catch (err) {
        console.error('Error toggling like:', err);
        res.status(500).json({ error: 'Failed to toggle like status.' });
    }
});


// ----------------------------------------------------------------------
// 5. FOLLOWERS MANAGEMENT (Protected routes)
// ----------------------------------------------------------------------

/**
 * @route POST /api/users/:targetUserId/follow
 * @desc Toggles the follow status for another user. Requires authentication.
 */
app.post('/api/users/:targetUserId/follow', authenticateToken, async (req, res) => {
    const followerId = req.user.user_id; // The user performing the follow action
    const followingId = parseInt(req.params.targetUserId); // The user being followed

    if (followerId === followingId) {
        return res.status(400).json({ error: 'Cannot follow yourself.' });
    }

    try {
        // Check if already following
        const checkQuery = 'SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2';
        const checkResult = await pool.query(checkQuery, [followerId, followingId]);

        if (checkResult.rows.length > 0) {
            // If following, unfollow (DELETE)
            await pool.query('DELETE FROM follows WHERE follower_id = $1 AND following_id = $2', [followerId, followingId]);
            res.status(200).json({ message: 'User unfollowed successfully.', following: false });
        } else {
            // If not following, follow (INSERT)
            await pool.query('INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)', [followerId, followingId]);
            res.status(200).json({ message: 'User followed successfully.', following: true });
        }
    } catch (err) {
        // Handle case where targetUserId might not exist (foreign key constraint)
        if (err.code === '23503') { 
            return res.status(404).json({ error: 'Target user not found.' });
        }
        console.error('Error toggling follow:', err);
        res.status(500).json({ error: 'Failed to toggle follow status.' });
    }
});


// ----------------------------------------------------------------------
// 6. SERVER STARTUP
// ----------------------------------------------------------------------
app.listen(port, () => {
    console.log(`Express server running at http://localhost:${port}`);
});
