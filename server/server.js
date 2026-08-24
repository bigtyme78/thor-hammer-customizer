import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import driveHelper from './driveHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Set no-cache middleware for fresh asset delivery
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Ensure directories exist
const dataDir = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Static folders
app.use('/uploads', express.static(uploadsDir));
app.use('/stl-assets', express.static(path.join(__dirname, 'stl')));

// Storage database file path
const dbPath = path.join(dataDir, 'orders.json');
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify([], null, 2));
}

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Helper to read/write JSON db
const readOrders = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const saveOrders = (orders) => {
  fs.writeFileSync(dbPath, JSON.stringify(orders, null, 2));
};

// API Routes
app.get('/api/orders', (req, res) => {
  const orders = readOrders();
  res.json(orders);
});

app.post('/api/orders', async (req, res) => {
  const orders = readOrders();
  const newOrder = {
    id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    createdAt: new Date().toISOString(),
    status: 'paid',
    ...req.body
  };
  orders.push(newOrder);
  saveOrders(orders);

  try {
    if (driveHelper.init()) {
      const folderId = await driveHelper.createOrderFolder(newOrder.id);
      if (folderId) {
        const specContent = `MJOLNIR CUSTOMIZER SPECIFICATION SHEET
Order ID: ${newOrder.id}
Date: ${newOrder.createdAt}
Customer Name: ${newOrder.customerName}
Customer Email: ${newOrder.customerEmail}
Shipping Address: ${newOrder.shippingAddress}
Payment Method: ${newOrder.paymentMethod || 'Credit Card'}

----------------------------------------
CUSTOMIZATION CHOICES:
----------------------------------------
Size: ${newOrder.customizations.size}
Team Theme: ${newOrder.customizations.team || 'None'}
Hammer Head: ${newOrder.customizations.head}
Filament Material: ${newOrder.customizations.material}
Engraving / Logo Style: ${newOrder.customizations.engraving}
Engraving Inscription Text: ${newOrder.customizations.engravingText || 'None'}
Custom Upload Logo URL: ${newOrder.customizations.customLogoUrl || 'None'}
Handle Grip wrap style: ${newOrder.customizations.handle}
Pommel Attachment: ${newOrder.customizations.pommel}
LED Conduit Glow: ${newOrder.customizations.glow}
Custom Color Profile:
  - Head Finish color: ${newOrder.customizations.customColors ? newOrder.customizations.customColors.head : 'Default'}
  - Handle Wrap color: ${newOrder.customizations.customColors ? newOrder.customizations.customColors.handle : 'Default'}
  - Pommel color:      ${newOrder.customizations.customColors ? newOrder.customizations.customColors.pommel : 'Default'}

Total Charged: $${newOrder.totalPrice}
`;
        await driveHelper.uploadSpecSheet(specContent, newOrder.id, folderId);

        if (newOrder.customizations.customLogoUrl) {
          const filename = path.basename(newOrder.customizations.customLogoUrl);
          const localPath = path.join(uploadsDir, filename);
          if (fs.existsSync(localPath)) {
            await driveHelper.uploadFile(localPath, filename, folderId);
          }
        }
      }
    }
  } catch (err) {
    console.error('Google Drive Sync failed:', err);
  }

  res.status(201).json(newOrder);
});

app.post('/api/upload-logo', upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ fileUrl });
});

app.post('/api/create-payment-intent', (req, res) => {
  const { amount } = req.body;
  res.json({
    clientSecret: 'pi_mock_' + Math.random().toString(36).substr(2, 15) + '_secret_' + Math.random().toString(36).substr(2, 10),
    amount
  });
});

// Serve built frontend assets in production with strict no-cache headers
const distDir = path.join(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, {
    etag: false,
    lastModified: false,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }));
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Thor Hammer Customizer backend running at http://localhost:${PORT}`);
});
