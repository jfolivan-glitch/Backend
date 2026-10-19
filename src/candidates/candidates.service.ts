
import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CandidatesService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createCandidate(
    name: string,
    position: string,
    party: string,
    description?: string,
  ) {
    const [result] = await this.pool()!.execute<OkPacket>(
      `INSERT INTO candidates
       (name, position, party, description)
       VALUES (?, ?, ?, ?)`,
      [name, position, party, description || null],
    );

    if (!result) {
      throw new Error('Failed to create candidate');
    }

    return {
      id: result.insertId,
      name,
      position,
      party,
      description,
    };
  }

  async findById(id: number) {
    const [rows] = await this.pool()!.execute<RowDataPacket[]>(
      `SELECT id, name, position, party, description, created_at
       FROM candidates
       WHERE id = ?`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException('Candidate not found');
    }

    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool()!.execute<RowDataPacket[]>(
      `SELECT id, name, position, party, description, created_at
       FROM candidates
       ORDER BY id ASC`,
    );

    return rows;
  }

  async updateCandidate(
    id: number,
    partial: {
      name?: string;
      position?: string;
      party?: string;
      description?: string;
    },
  ) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.name !== undefined) {
      fields.push('name = ?');
      values.push(partial.name);
    }

    if (partial.position !== undefined) {
      fields.push('position = ?');
      values.push(partial.position);
    }

    if (partial.party !== undefined) {
      fields.push('party = ?');
      values.push(partial.party);
    }

    if (partial.description !== undefined) {
      fields.push('description = ?');
      values.push(partial.description);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const sql = `
      UPDATE candidates
      SET ${fields.join(', ')}
      WHERE id = ?
    `;

    const [result] = await this.pool()!.execute<OkPacket>(
      sql,
      values,
    );

    if (result.affectedRows === 0) {
      return this.findById(id);
    }

    return this.findById(id);
  }

  async deleteCandidate(id: number) {
    const [result] = await this.pool()!.execute<OkPacket>(
      'DELETE FROM candidates WHERE id = ?',
      [id],
    );

    if (result.affectedRows === 0) {
      throw new NotFoundException('Candidate not found');
    }

    return {
      message: 'Candidate deleted successfully',
    };
  }

  async getAllDetails() {
    const [rows] = await this.pool()!.execute<RowDataPacket[]>(
      `SELECT
         c.id,
         c.name,
         c.position,
         c.party,
         c.description,
         c.created_at,
         COALESCE(AVG(s.score), 0) AS average_score,
         COUNT(s.id) AS total_scores
       FROM candidates c
       LEFT JOIN scoring s ON s.candidate_id = c.id
       GROUP BY
         c.id,
         c.name,
         c.position,
         c.party,
         c.description,
         c.created_at
       ORDER BY c.id ASC`,
    );

    const candidates = await Promise.all(
      rows.map(async (candidate) => {
        const [traits] = await this.pool()!.execute<RowDataPacket[]>(
          `SELECT trait_name, trait_value
           FROM visual_traits
           WHERE candidate_id = ?`,
          [candidate.id],
        );

        return {
          ...candidate,
          visual_traits: traits,
        };
      }),
    );

    return candidates;
  }
}
