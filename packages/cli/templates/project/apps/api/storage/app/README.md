Application file storage. Uploaded files are stored here.

This directory is ignored by git (except this README). Configure your
storage driver in `config/storage.ts` to use local disk, S3, or another
provider. Files placed here are served by the API if a static-files
plugin is registered; otherwise they are private to the backend.
