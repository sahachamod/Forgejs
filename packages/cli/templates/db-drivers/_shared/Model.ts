import type { Knex } from "knex";
import { db } from "../../config/database.js";

type Related<T extends object> = { query: () => Knex.QueryBuilder<T, T[]> };

/**
 * Base class for Knex-backed models. find()/all() return plain row objects,
 * not instances, so relations are static too - call them with the parent
 * row's id, e.g. `User.hasMany(Post, "userId", user.id)`.
 */
export abstract class Model {
  static table: string;

  /** One row's children in another table, e.g. a user's posts. */
  static hasMany<T extends object = Record<string, unknown>>(
    related: Related<T>,
    foreignKey: string,
    id: number | string
  ): Knex.QueryBuilder<T, T[]> {
    return related.query().where({ [foreignKey]: id } as Partial<T>);
  }

  /** The parent row a foreign key points to, e.g. a post's author. */
  static belongsTo<T extends object = Record<string, unknown>>(
    related: Related<T>,
    value: number | string
  ): Promise<T | undefined> {
    return related.query().where({ id: value } as unknown as Partial<T>).first();
  }

  /** Same relationship as belongsTo, phrased from the other side (one row, not many). */
  static hasOne<T extends object = Record<string, unknown>>(
    related: Related<T>,
    foreignKey: string,
    id: number | string
  ): Promise<T | undefined> {
    return related.query().where({ [foreignKey]: id } as Partial<T>).first();
  }
}
