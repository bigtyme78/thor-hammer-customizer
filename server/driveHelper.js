import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

// Google Drive API integration helper
class GoogleDriveHelper {
  constructor() {
    this.drive = null;
    this.parentFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID || null; // Shared Google Drive Folder ID
  }

  // Initialize client using service account key file
  init() {
    const keyPath = path.join(process.cwd(), 'server', 'credentials.json');
    if (!fs.existsSync(keyPath)) {
      console.warn('Google Drive Credentials file not found at server/credentials.json. Google Drive sync will be bypassed.');
      return false;
    }

    try {
      const auth = new google.auth.GoogleAuth({
        keyFile: keyPath,
        scopes: ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive']
      });
      this.drive = google.drive({ version: 'v3', auth });
      console.log('Google Drive API Client Initialized Successfully.');
      return true;
    } catch (err) {
      console.error('Failed to initialize Google Drive client:', err);
      return false;
    }
  }

  // Create subfolder for an order
  async createOrderFolder(orderId) {
    if (!this.drive) return null;

    try {
      const fileMetadata = {
        name: `Order_${orderId}`,
        mimeType: 'application/vnd.google-apps.folder',
        parents: this.parentFolderId ? [this.parentFolderId] : []
      };

      const folder = await this.drive.files.create({
        resource: fileMetadata,
        fields: 'id'
      });
      return folder.data.id;
    } catch (err) {
      console.error('Error creating folder on Google Drive:', err);
      return null;
    }
  }

  // Upload file to the specific order folder
  async uploadFile(filePath, fileName, folderId) {
    if (!this.drive || !fs.existsSync(filePath)) return null;

    try {
      const fileMetadata = {
        name: fileName,
        parents: [folderId]
      };
      const media = {
        body: fs.createReadStream(filePath)
      };

      const file = await this.drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, webViewLink'
      });
      return file.data;
    } catch (err) {
      console.error(`Error uploading file ${fileName} to Google Drive:`, err);
      return null;
    }
  }

  // Write spec sheet string directly to a file on Google Drive
  async uploadSpecSheet(specContent, orderId, folderId) {
    if (!this.drive) return null;

    try {
      // Create a temporary local file or stream it
      const tempPath = path.join(process.cwd(), 'server', 'uploads', `SpecSheet_${orderId}.txt`);
      fs.writeFileSync(tempPath, specContent);
      
      const fileData = await this.uploadFile(tempPath, `SpecSheet_${orderId}.txt`, folderId);
      
      // Clean up temp file
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      return fileData;
    } catch (err) {
      console.error('Error uploading spec sheet to Google Drive:', err);
      return null;
    }
  }
}

export default new GoogleDriveHelper();
