/**
 * Repositories hide the ORM/driver behind a plain method-call interface, so a
 * controller or service calls `repository.findById(id)` without caring
 * whether that's a Knex query, a Mongoose query, or (as below) nothing at
 * all yet.
 */
export interface ExampleRecord {
  id: string;
  name: string;
}

export class ExampleRepository {
  private readonly rows = new Map<string, ExampleRecord>();

  async findById(id: string): Promise<ExampleRecord | undefined> {
    return this.rows.get(id);
  }

  async create(record: ExampleRecord): Promise<ExampleRecord> {
    this.rows.set(record.id, record);
    return record;
  }
}
