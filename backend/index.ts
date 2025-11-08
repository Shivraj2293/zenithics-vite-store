import express, { Request, Response } from 'express';
import cors from 'cors';
import { PrismaClient, OrderStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticateToken, isAdmin } from './middleware'; // Import BOTH middleware
import multer from 'multer';
import path from 'path';
import fs from 'fs';

console.log('--- SERVER RESTARTING WITH LATEST CODE ---');

// Initialize
const app = express();
const prisma = new PrismaClient();
// IMPORTANT: Move your JWT_SECRET to a .env file in a real application!
const JWT_SECRET = process.env.JWT_SECRET || 'XlNJGwDyOrqEeIFgURRKnvgiWDK8jQEmgiHydjapizg'; // Use env variable or fallback

// --- Middleware ---
app.use(cors()); // Allow requests from your frontend origin
app.use(express.json()); // Parse JSON bodies

// Make prisma client available to middleware/routes via request object
app.use((req: Request, res: Response, next) => {
  (req as any).prisma = prisma;
  next();
});

// --- File Upload Setup ---
// Ensure the uploads directory exists
const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Serve static files (uploaded images) from the 'public/uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// POST /api/upload - Handle single file upload (input name 'image')
// Protected: Only logged-in users can upload (adjust if needed)
app.post('/api/upload', authenticateToken, upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  // Return the relative URL path
  const filePath = `/uploads/${req.file.filename}`;
  res.status(201).json({ filePath }); // Use 201 Created status
});

// ===================================
//  Public Routes
// ===================================

// GET /api/products - Get all products
app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
        orderBy: { createdAt: 'desc' } // Example: order by newest
    });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/search?q= - Search products by name or description
app.get('/api/products/search', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string; // Get search query from URL (e.g., /search?q=arduino)
    console.log("Received search query:", query);

    if (!query) {
      return res.status(400).json({ error: 'Search query parameter "q" is required' });
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [ // Search in multiple fields
          {
            name: {
              contains: query,
              mode: 'insensitive', // Case-insensitive search
            },
          },
          {
            description: {
              contains: query,
              mode: 'insensitive',
            },
          },
           { // Optional: Search category too
            category: {
              contains: query,
              mode: 'insensitive',
            },
          },
        ],
      },
       orderBy: {
           name: 'asc' // Order results alphabetically
       },
       take: 20 // Limit results to avoid sending too much data
    });
    console.log("Found products:", products);

    res.json(products);

  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

// GET /api/products/:idOrSlug - Get a single product
app.get('/api/products/:idOrSlug', async (req: Request, res: Response) => {
  try {
    const { idOrSlug } = req.params;
    const product = await prisma.product.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// GET /api/products/category/:categoryName - Get products by category
app.get('/api/products/category/:categoryName', async (req: Request, res: Response) => {
  try {
    const { categoryName } = req.params;
    // Decode the category name from the URL if it contains spaces etc.
    const decodedCategoryName = decodeURIComponent(categoryName);

    const products = await prisma.product.findMany({
      where: {
        category: {
          // Use 'equals' for exact match, case-insensitive
          equals: decodedCategoryName,
          mode: 'insensitive',
        },
      },
      orderBy: { name: 'asc' }, // Order by name
    });

    // It's okay to return an empty array if no products match
    res.json(products);

  } catch (error) {
    console.error(`Error fetching products for category ${req.params.categoryName}:`, error);
    res.status(500).json({ error: 'Failed to fetch products by category' });
  }
});

// GET /api/menu - Get public mega menu structure
app.get('/api/menu', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.megaMenuCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        subcategories: {
          orderBy: { title: 'asc' },
          include: {
            linkedProducts: {
              include: {
                product: { select: { id: true, name: true, slug: true } } // Select necessary product fields
              },
               orderBy: { product: { name: 'asc' } } // Order links by product name
            }
          }
        }
      }
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({ error: 'Failed to fetch menu data' });
  }
});

app.get('/api/categories/list', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.megaMenuCategory.findMany({
      select: {
        id: true, // Include ID if needed for value
        name: true, // Select only the name
      },
      orderBy: { name: 'asc' }, // Order alphabetically
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching category list:', error);
    res.status(500).json({ error: 'Failed to fetch category list' });
  }
});

// ===================================
//  Auth Routes
// ===================================

// POST /api/auth/register
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, password, title, firstName, lastName, countryCode, phone, dob } = req.body;

    if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ error: 'Missing required fields (email, password, firstName, lastName)' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' }); // 409 Conflict
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        hashedPassword,
        title,
        firstName,
        lastName,
        countryCode,
        phone,
        dob: dob ? new Date(dob) : null,
      },
    });
    // Don't send password back, even hashed
    const userResponse = { id: user.id, email: user.email, name: user.firstName };
    res.status(201).json({ message: 'User created successfully', user: userResponse });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
     if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.hashedPassword) { // Check if user exists and has a password set
      return res.status(401).json({ error: 'Invalid email or password' }); // 401 Unauthorized
    }
    const isPasswordValid = await bcrypt.compare(password, user.hashedPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' }); // 401 Unauthorized
    }
    const token = jwt.sign(
      { userId: user.id }, // Keep payload minimal
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    // Send back token and basic user info (excluding password)
    res.json({
        message: 'Login successful',
        token,
        user: { id: user.id, email: user.email, name: user.firstName, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ===================================
//  Protected User Routes
// ===================================

// Helper function to find or create a user's cart (PENDING order)
const getOrCreateCart = async (userId: string) => {
  let cart = await prisma.order.findFirst({
    where: { userId: userId, status: OrderStatus.PENDING },
  });
  if (!cart) {
    cart = await prisma.order.create({
      data: { userId: userId, status: OrderStatus.PENDING, total: 0 },
    });
  }
  return cart;
};

// GET /api/cart - Get user's cart
app.get('/api/cart', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.order.findFirst({
      where: { userId: userId, status: OrderStatus.PENDING },
      include: {
        items: {
          orderBy: { createdAt: 'asc' }, // Show items in order added
          include: { product: true },
        },
      },
    });
    if (!cart) {
      return res.json({ id: null, items: [], total: 0 }); // Return consistent structure
    }
    // Recalculate total on the server for accuracy
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.json({ ...cart, total });
  } catch (error) {
    console.error('Error getting cart:', error);
    res.status(500).json({ error: 'Failed to get cart' });
  }
});

// POST /api/cart - Add item to cart
app.post('/api/cart', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { productId, quantity } = req.body;

    if (!productId || typeof quantity !== 'number' || quantity <= 0) {
        return res.status(400).json({ error: 'Valid productId and positive quantity are required' });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (product.stock < quantity) {
        return res.status(400).json({ error: 'Not enough stock available' });
    }

    const cart = await getOrCreateCart(userId);
    const existingItem = await prisma.orderItem.findFirst({
      where: { orderId: cart.id, productId: productId },
    });

    let updatedItem;
    if (existingItem) {
      updatedItem = await prisma.orderItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
        include: { product: true } // Include product for response
      });
    } else {
      updatedItem = await prisma.orderItem.create({
        data: {
          orderId: cart.id,
          productId: productId,
          quantity: quantity,
          price: product.price, // Store price at time of adding
        },
         include: { product: true } // Include product for response
      });
    }
    // Return the updated/created item and a success message
    res.status(201).json({ message: 'Item added to cart', item: updatedItem });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Failed to add item' });
  }
});


// ... (after POST /api/cart)

// PUT /api/cart/items/:itemId - Update item quantity in cart
app.put('/api/cart/items/:itemId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ error: 'Valid positive quantity is required' });
    }

    // Find the order item and ensure it belongs to the user's PENDING order
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        id: itemId,
        order: {
          userId: userId,
          status: OrderStatus.PENDING,
        },
      },
      include: { product: true } // Include product for stock check
    });

    if (!orderItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    // Check stock
    if (orderItem.product.stock < quantity) {
        return res.status(400).json({ error: `Not enough stock for ${orderItem.product.name}. Available: ${orderItem.product.stock}` });
    }

    // Update the quantity
    const updatedItem = await prisma.orderItem.update({
      where: { id: itemId },
      data: { quantity: quantity },
    });

    res.json(updatedItem);

  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ error: 'Failed to update item quantity' });
  }
});

// DELETE /api/cart/items/:itemId - Remove item from cart
app.delete('/api/cart/items/:itemId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { itemId } = req.params;

    // Find the order item and ensure it belongs to the user's PENDING order
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        id: itemId,
        order: {
          userId: userId,
          status: OrderStatus.PENDING,
        },
      },
    });

    if (!orderItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    // Delete the item
    await prisma.orderItem.delete({
      where: { id: itemId },
    });

    res.status(204).send(); // 204 No Content indicates success

  } catch (error) {
    console.error('Error removing cart item:', error);
    res.status(500).json({ error: 'Failed to remove item' });
  }
});


// POST /api/checkout
// ... (rest of your routes)

// POST /api/checkout - Convert cart to order
app.post('/api/checkout', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.order.findFirst({
      where: { userId: userId, status: OrderStatus.PENDING },
      include: { items: { include: { product: true } } }, // Include product for stock check
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // --- Transaction for Stock Check and Order Update ---
    const order = await prisma.$transaction(async (tx) => {
        let calculatedTotal = 0;
        // 1. Verify stock and calculate total within transaction
        for (const item of cart.items) {
            if (item.product.stock < item.quantity) {
                throw new Error(`Not enough stock for ${item.product.name}`);
            }
            calculatedTotal += item.price * item.quantity;
        }

        // 2. Update stock levels
        await Promise.all(cart.items.map(item =>
            tx.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity } },
            })
        ));

        // 3. Update order status and total
        const finalizedOrder = await tx.order.update({
            where: { id: cart.id },
            data: {
                status: OrderStatus.PROCESSING,
                total: calculatedTotal, // Save the final calculated total
            },
        });
        return finalizedOrder;
    });
    // --- End Transaction ---

    // TODO: Integrate real payment processing here before the transaction

    res.json({ message: 'Checkout successful!', orderId: order.id, total: order.total });

  } catch (error: any) {
    console.error('Checkout error:', error);
     // Handle specific stock error message
    if (error.message.startsWith('Not enough stock')) {
        return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// GET /api/users/me - Get current user profile
app.get('/api/users/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, firstName: true, lastName: true, title: true, dob: true, role: true },
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// GET /api/orders - Get user's order history (non-pending)
app.get('/api/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const orders = await prisma.order.findMany({
      where: { userId: userId, status: { not: OrderStatus.PENDING } },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/wishlist - Get user's wishlist
app.get('/api/wishlist', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const userWithWishlist = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        wishlistedProducts: { // Select the related products
          orderBy: { name: 'asc' }, // Order wishlist by name
          // Select specific product fields needed for display
          select: { id: true, name: true, slug: true, price: true, images: true, category: true }
        }
      }
    });

    if (!userWithWishlist) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(userWithWishlist.wishlistedProducts || []); // Return the array of products

  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

// POST /api/wishlist - Add a product to wishlist
app.post('/api/wishlist', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'productId is required' });
    }

    // Connect the product to the user's wishlist
    await prisma.user.update({
      where: { id: userId },
      data: {
        wishlistedProducts: {
          connect: { id: productId } // Use connect for many-to-many
        }
      }
    });

    res.status(201).json({ message: 'Product added to wishlist' });

  } catch (error) {
    console.error('Error adding to wishlist:', error);
    // Handle cases like product not found or already connected if needed
    res.status(500).json({ error: 'Failed to add product to wishlist' });
  }
});

// DELETE /api/wishlist/:productId - Remove a product from wishlist
app.delete('/api/wishlist/:productId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { productId } = req.params;

    // Disconnect the product from the user's wishlist
    await prisma.user.update({
      where: { id: userId },
      data: {
        wishlistedProducts: {
          disconnect: { id: productId } // Use disconnect for many-to-many
        }
      }
    });

    res.status(204).send(); // No content on successful delete

  } catch (error) {
    console.error('Error removing from wishlist:', error);
    // Handle cases like product not found
    res.status(500).json({ error: 'Failed to remove product from wishlist' });
  }
});

// POST /api/custom-projects - Submit custom project request
app.post('/api/custom-projects', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { projectTitle, projectDetails, budgetRange, deadline } = req.body;
    if (!projectTitle || !projectDetails) {
      return res.status(400).json({ error: 'Project title and details are required' });
    }
    const newRequest = await prisma.customProjectRequest.create({
      data: {
        userId,
        projectTitle,
        projectDetails,
        budgetRange,
        deadline: deadline ? new Date(deadline) : null,
      },
    });
    // TODO: Send an email notification to admin here
    res.status(201).json({ message: 'Custom project request submitted successfully!', request: newRequest });
  } catch (error) {
    console.error('Error submitting custom project:', error);
    res.status(500).json({ error: 'Failed to submit request' });
  }
});



// ... (after GET /api/orders)

// GET /api/orders/:orderId - Get details for a single order
app.get('/api/orders/:orderId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        // Include necessary details for the detail page
        items: {
          orderBy: { product: { name: 'asc' } }, // Order items alphabetically
          include: {
            product: { // Include product details
              select: { id: true, name: true, slug: true, images: true } // Select needed fields
            }
          }
        },
        // You might include user details here if needed, like shipping address
        // if you add address relations to the Order model later
        // user: { select: { firstName: true, lastName: true, /* address fields */ } }
      }
    });

    // Verify order exists and belongs to the user
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (order.userId !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this order' });
    }

    // Exclude sensitive user info if you included the user relation
    // const { user, ...orderDetails } = order;

    res.json(order); // Send the detailed order data

  } catch (error) {
    console.error(`Error fetching order ${req.params.orderId}:`, error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// PATCH /api/orders/:orderId/cancel
// ... (rest of routes)

// PATCH /api/orders/:orderId/cancel - Cancel an order and restore stock
app.patch('/api/orders/:orderId/cancel', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { orderId } = req.params;

    // --- Use a Transaction ---
    const updatedOrder = await prisma.$transaction(async (tx) => {
        // 1. Find the order, ensure it belongs to the user, and include items/products
        const order = await tx.order.findUnique({
          where: { id: orderId },
          include: {
            items: { // Need items to know what stock to restore
              select: {
                productId: true,
                quantity: true,
              }
            }
          }
        });

        if (!order) {
          // Throw error inside transaction to cause rollback
          throw new Error('Order not found');
        }
        if (order.userId !== userId) {
          throw new Error('Forbidden: You do not own this order');
        }

        // 2. Check if cancellable
        const cancellableStatuses: OrderStatus[] = [OrderStatus.PROCESSING]; // Define cancellable statuses
        if (!cancellableStatuses.includes(order.status)) {
          throw new Error(`Order cannot be cancelled in its current status (${order.status})`);
        }

        // 3. Restore stock for each item in the order
        await Promise.all(order.items.map(item =>
          tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }, // Increment stock
          })
        ));

        // 4. Update the order status
        const cancelledOrder = await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.CANCELLED },
        });

        console.log(`Order ${orderId} cancelled. Stock restored for ${order.items.length} items.`);
        return cancelledOrder; // Return the updated order from the transaction
    });
    // --- End Transaction ---

    res.json({ message: 'Order cancelled successfully', order: updatedOrder });

  } catch (error: any) {
    console.error('Error cancelling order:', error);
    // Send back specific error messages from the transaction
    if (error.message.includes('Order not found')) {
        return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Forbidden')) {
        return res.status(403).json({ error: error.message });
    }
    if (error.message.includes('cannot be cancelled')) {
         return res.status(400).json({ error: error.message });
    }
    // Generic error for other issues (like stock update failure)
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// ===================================
//  Admin Routes (Protected by adminMiddleware)
// ===================================
const adminMiddleware = [authenticateToken, isAdmin];

// --- Admin Product CRUD ---
app.post('/api/admin/products', adminMiddleware, async (req: Request, res: Response) => {
  try {
    // Add validation if needed
    const newProduct = await prisma.product.create({ data: req.body });
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updatedProduct = await prisma.product.update({ where: { id }, data: req.body });
    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(404).json({ error: 'Product not found or failed to update' });
  }
});

app.delete('/api/admin/products/:id', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Consider adding checks here if product is in existing orders before deleting
    await prisma.product.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(404).json({ error: 'Product not found or failed to delete' });
  }
});

app.get('/api/admin/products/list', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const products = await prisma.product.findMany({
            select: { id: true, name: true }, orderBy: { name: 'asc' }
        });
        res.json(products);
    } catch (error) { res.status(500).json({ error: 'Failed to fetch product list' }); }
});


// --- Admin Mega Menu CRUD (Updated Structure) ---
// GET all categories for admin
app.get('/api/admin/menu/categories', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const categories = await prisma.megaMenuCategory.findMany({
            orderBy: { name: 'asc' },
            include: { subcategories: { orderBy: { title: 'asc' }, include: { linkedProducts: { include: { product: { select: { id: true, name: true } } }, orderBy: { product: { name: 'asc' } } } } } }
        });
        res.json(categories);
    } catch (error) { console.error(error); res.status(500).json({ error: 'Failed to fetch categories' }); }
});

// POST create category
app.post('/api/admin/menu/categories', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const { name, imageUrl, imageLink, imageTitle } = req.body;
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        const newCategory = await prisma.megaMenuCategory.create({ data: { name, imageUrl, imageLink, imageTitle } });
        res.status(201).json(newCategory);
    } catch (error) { console.error(error); res.status(500).json({ error: 'Failed to create category' }); }
});

// PUT update category
app.put('/api/admin/menu/categories/:id', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const { name, imageUrl, imageLink, imageTitle } = req.body;
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        const updatedCategory = await prisma.megaMenuCategory.update({ where: { id: req.params.id }, data: { name, imageUrl, imageLink, imageTitle } });
        res.json(updatedCategory);
    } catch (error) { console.error(error); res.status(404).json({ error: 'Category not found or failed to update' }); }
});

// DELETE category
app.delete('/api/admin/menu/categories/:id', adminMiddleware, async (req: Request, res: Response) => {
    try {
        await prisma.megaMenuCategory.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (error) { console.error(error); res.status(404).json({ error: 'Category not found or failed to delete' }); }
});

// POST create subcategory
app.post('/api/admin/menu/categories/:categoryId/subcategories', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const { title } = req.body;
        if (!title) return res.status(400).json({ error: 'Subcategory title is required' });
        const newSubcategory = await prisma.megaMenuSubcategory.create({ data: { title, categoryId: req.params.categoryId } });
        res.status(201).json(newSubcategory);
    } catch (error) { console.error(error); res.status(500).json({ error: 'Failed to create subcategory' }); }
});

// PUT update subcategory
app.put('/api/admin/menu/subcategories/:id', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const { title } = req.body;
        if (!title) return res.status(400).json({ error: 'Subcategory title is required' });
        const updatedSubcategory = await prisma.megaMenuSubcategory.update({ where: { id: req.params.id }, data: { title } });
        res.json(updatedSubcategory);
    } catch (error) { console.error(error); res.status(404).json({ error: 'Subcategory not found or failed to update' }); }
});

// DELETE subcategory
app.delete('/api/admin/menu/subcategories/:id', adminMiddleware, async (req: Request, res: Response) => {
    try {
        await prisma.megaMenuSubcategory.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (error) { console.error(error); res.status(404).json({ error: 'Subcategory not found or failed to delete' }); }
});

// POST link product to subcategory
app.post('/api/admin/menu/subcategories/:subcategoryId/products', adminMiddleware, async (req: Request, res: Response) => {
    try {
        const { productId } = req.body;
        if (!productId) return res.status(400).json({ error: 'Product ID is required' });
        const productExists = await prisma.product.findUnique({ where: { id: productId } });
        if (!productExists) return res.status(404).json({ error: 'Product not found' });
        const newLink = await prisma.megaMenuProductLink.create({
            data: { subcategoryId: req.params.subcategoryId, productId: productId },
            include: { product: { select: { id: true, name: true } } }
        });
        res.status(201).json(newLink);
    } catch (error: any) {
         console.error(error);
         if (error.code === 'P2002') {
             return res.status(409).json({ error: 'Product is already linked to this subcategory' });
         }
         res.status(500).json({ error: 'Failed to link product' });
     }
});

// DELETE product link
app.delete('/api/admin/menu/productlinks/:id', adminMiddleware, async (req: Request, res: Response) => {
    try {
        await prisma.megaMenuProductLink.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (error) { console.error(error); res.status(404).json({ error: 'Product link not found or failed to delete' }); }
});


// --- Start the Server ---
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Successfully connected to the database');
    app.listen(PORT, () => {
      console.log(`🚀 Backend server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ FAILED TO CONNECT TO DATABASE');
    console.error(error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server')
  await prisma.$disconnect()
  // Close server etc. if needed
  process.exit(0)
})

startServer();