const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const crypto = require('crypto'); // Built-in Node.js module
const config = require('../config/env');
const logger = require('./logger');

/**
 * Calculate file hash for idempotency
 * @param {string} filePath - Path to file
 * @returns {Promise<string>} File hash
 */
const calculateFileHash = (filePath) => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);

    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
};

/**
 * Parse CSV file
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<Array>} Array of records
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = fs.createReadStream(filePath);

    stream
      .pipe(csv())
      .on('data', (data) => {
        // Normalize CSV data
        const record = {
          transactionId: data.transactionId || data['Transaction ID'] || data['transaction_id'],
          referenceNumber: data.referenceNumber || data['Reference Number'] || data['reference_number'] || null,
          amount: parseFloat(data.amount || data.Amount || 0),
          date: new Date(data.date || data.Date || data.transactionDate || data['Transaction Date']),
        };

        // Validate required fields
        if (record.transactionId && !isNaN(record.amount) && record.date && !isNaN(record.date.getTime())) {
          results.push(record);
        }
      })
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

/**
 * Parse Excel file
 * @param {string} filePath - Path to Excel file
 * @returns {Promise<Array>} Array of records
 */
const parseExcel = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    return data.map((row) => {
      return {
        transactionId: row.transactionId || row['Transaction ID'] || row['transaction_id'],
        referenceNumber: row.referenceNumber || row['Reference Number'] || row['reference_number'] || null,
        amount: parseFloat(row.amount || row.Amount || 0),
        date: new Date(row.date || row.Date || row.transactionDate || row['Transaction Date']),
      };
    }).filter((record) => {
      // Validate required fields
      return record.transactionId && !isNaN(record.amount) && record.date && !isNaN(record.date.getTime());
    });
  } catch (error) {
    logger.error('Error parsing Excel file:', error);
    throw new Error('Failed to parse Excel file');
  }
};

/**
 * Process uploaded file
 * @param {string} filePath - Path to uploaded file
 * @param {string} originalFileName - Original file name
 * @returns {Promise<{hash: string, records: Array}>}
 */
const processFile = async (filePath, originalFileName) => {
  try {
    // Calculate file hash
    const hash = await calculateFileHash(filePath);

    // Determine file type and parse
    const ext = path.extname(originalFileName).toLowerCase();
    let records;

    if (ext === '.csv') {
      records = await parseCSV(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
      records = await parseExcel(filePath);
    } else {
      throw new Error('Unsupported file format. Only CSV and Excel files are supported.');
    }

    // Validate record count
    if (records.length === 0) {
      throw new Error('No valid records found in file');
    }

    if (records.length > config.MAX_RECORDS_PER_FILE) {
      throw new Error(`File contains more than ${config.MAX_RECORDS_PER_FILE} records`);
    }

    logger.info(`Processed file: ${originalFileName}, Records: ${records.length}, Hash: ${hash}`);

    return { hash, records };
  } catch (error) {
    logger.error('Error processing file:', error);
    throw error;
  }
};

module.exports = {
  calculateFileHash,
  parseCSV,
  parseExcel,
  processFile,
};
