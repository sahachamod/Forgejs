import { mongoose } from "../../config/database.js";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
  role: string;
}

interface UserDocument {
  email: string;
  name?: string;
  passwordHash: string;
  role: string;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, default: "user" },
  },
  { timestamps: true }
);

const UserModel = (mongoose.models.User as mongoose.Model<UserDocument>) ?? mongoose.model<UserDocument>("User", userSchema);

function mapDoc(doc: (UserDocument & { _id: unknown }) | null): AuthUser | undefined {
  if (!doc) return undefined;
  return { id: String(doc._id), email: doc.email, name: doc.name ?? undefined, passwordHash: doc.passwordHash, role: doc.role };
}

export async function findUserByEmail(email: string): Promise<AuthUser | undefined> {
  return mapDoc(await UserModel.findOne({ email }).lean());
}

export async function findUserById(id: string): Promise<AuthUser | undefined> {
  return mapDoc(await UserModel.findById(id).lean());
}

export async function createUser(data: { email: string; name?: string; passwordHash: string }): Promise<AuthUser> {
  // Role always defaults to "user" here - there's no self-service way to sign up as
  // anything else. Grant elevated roles with `forgejs user:role <email> <role>`.
  const doc = await UserModel.create({ ...data, role: "user" });
  return mapDoc(doc.toObject())!;
}

export async function setUserRole(id: string, role: string): Promise<void> {
  await UserModel.findByIdAndUpdate(id, { role });
}
