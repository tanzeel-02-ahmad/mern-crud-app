import mongoose from "mongoose";

const userSchema = mongoose.Schema({
  name: { type: String, trim: true },
  username: { type: String, trim: true },
  email: { type: String, trim: true },
  phone: { type: String, trim: true },
});

const User = mongoose.model("user", userSchema);

export default User;
