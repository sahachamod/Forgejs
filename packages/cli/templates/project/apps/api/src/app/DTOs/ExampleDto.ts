/**
 * DTOs describe the shape of data crossing a boundary (a controller's
 * response, a job's payload) - plain types, no behavior. See also
 * types/contracts.ts for shapes shared with the web app.
 */
export interface ExampleDto {
  id: string;
  createdAt: string;
}
