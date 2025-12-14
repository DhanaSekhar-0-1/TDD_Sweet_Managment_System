// src/models/Sweet.ts
import pool from '../config/database';
import { Sweet, CreateSweetDTO, UpdateSweetDTO, SearchSweetsQuery } from '../types';

export class SweetModel {
  /**
   * Create a new sweet
   */
  static async create(data: CreateSweetDTO): Promise<Sweet> {
    const query = `
      INSERT INTO sweets (name, category, price, quantity, description)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [
      data.name,
      data.category,
      data.price,
      data.quantity,
      data.description || null,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Get all sweets
   */
  static async findAll(): Promise<Sweet[]> {
    const query = 'SELECT * FROM sweets ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  /**
   * Find sweet by ID
   */
  static async findById(id: number): Promise<Sweet | null> {
    const query = 'SELECT * FROM sweets WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Search sweets with filters
   */
  static async search(filters: SearchSweetsQuery): Promise<Sweet[]> {
    let query = 'SELECT * FROM sweets WHERE 1=1';
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.name) {
      query += ` AND name ILIKE $${paramIndex}`;
      values.push(`%${filters.name}%`);
      paramIndex++;
    }

    if (filters.category) {
      query += ` AND category ILIKE $${paramIndex}`;
      values.push(`%${filters.category}%`);
      paramIndex++;
    }

    if (filters.minPrice !== undefined) {
      query += ` AND price >= $${paramIndex}`;
      values.push(filters.minPrice);
      paramIndex++;
    }

    if (filters.maxPrice !== undefined) {
      query += ` AND price <= $${paramIndex}`;
      values.push(filters.maxPrice);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Update sweet
   */
  static async update(id: number, data: UpdateSweetDTO): Promise<Sweet | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex}`);
      values.push(data.name);
      paramIndex++;
    }

    if (data.category !== undefined) {
      fields.push(`category = $${paramIndex}`);
      values.push(data.category);
      paramIndex++;
    }

    if (data.price !== undefined) {
      fields.push(`price = $${paramIndex}`);
      values.push(data.price);
      paramIndex++;
    }

    if (data.quantity !== undefined) {
      fields.push(`quantity = $${paramIndex}`);
      values.push(data.quantity);
      paramIndex++;
    }

    if (data.description !== undefined) {
      fields.push(`description = $${paramIndex}`);
      values.push(data.description);
      paramIndex++;
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE sweets
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  /**
   * Delete sweet
   */
  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM sweets WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Update quantity (purchase)
   */
  static async updateQuantity(id: number, quantityChange: number): Promise<Sweet | null> {
    const query = `
      UPDATE sweets
      SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [quantityChange, id]);
    return result.rows[0] || null;
  }

  /**
   * Get categories
   */
  static async getCategories(): Promise<string[]> {
    const query = 'SELECT DISTINCT category FROM sweets ORDER BY category';
    const result = await pool.query(query);
    return result.rows.map(row => row.category);
  }

  /**
   * Get featured sweets (limited for mobile)
   */
  static async getFeatured(limit: number = 10): Promise<Sweet[]> {
    const query = 'SELECT * FROM sweets WHERE quantity > 0 ORDER BY created_at DESC LIMIT $1';
    const result = await pool.query(query, [limit]);
    return result.rows;
  }
}