/**
 * This project's models don't fire lifecycle hooks automatically (Knex and
 * Mongoose don't share one hook API) - call these yourself at the point you
 * create/update/delete a row, or wire them into a Mongoose schema's
 * pre/post hooks if you're on the MongoDB driver.
 */
export const ExampleObserver = {
  created(row: { id: string | number }) {
    console.log(`[observer] created #${row.id}`);
  },
  updated(row: { id: string | number }) {
    console.log(`[observer] updated #${row.id}`);
  },
  deleted(row: { id: string | number }) {
    console.log(`[observer] deleted #${row.id}`);
  },
};
