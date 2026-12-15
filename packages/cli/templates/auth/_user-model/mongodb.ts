import { mongoose } from "../../config/database.js";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
}

interface UserDocument {
  email: string;
  name?: string;
  passwordHash: string;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const UserModel = (mongoose.models.User as mongoose.Model<UserDocument>) ?? mongoose.model<UserDocument>("User", userSchema);

function mapDoc(doc: (UserDocument & { _id: unknown }) | null): AuthUser | undefined {
  if (!doc) return undefined;
  return { id: String(doc._id), email: doc.email, name: doc.name ?? undefined, passwordHash: doc.passwordHash };
}

export async function findUserByEmail(email: string): Promise<AuthUser | undefined> {
  return mapDoc(await UserModel.findOne({ email }).lean());
}

export async function findUserById(id: string): Promise<AuthUser | undefined> {
  return mapDoc(await UserModel.findById(id).lean());
}

export async function createUser(data: { email: string; name?: string; passwordHash: string }): Promise<AuthUser> {
  const doc = await UserModel.create(data);
  return mapDoc(doc.toObject())!;
}
