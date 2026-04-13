const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Please provide a name'],
      trim:     true,
    },
    email: {
      type:      String,
      required:  [true, 'Please provide an email'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/\S+@\S+\.\S+/, 'Please provide a valid email'],
    },
    username: {
      type:     String,
      required: [true, 'Please provide a username'],
      unique:   true,
      lowercase: true,
      trim:     true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    password: {
      type:     String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:   false,
    },
    role: {
      type:    String,
      enum:    ['user', 'chef', 'admin'],
      default: 'chef',
    },
    bio:      { type: String, default: '' },
    location: { type: String, default: '' },
    website:  { type: String, default: '' },
    avatar: {
      type: String,
      default: function () {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(this.name || 'Chef')}&background=f97316&color=fff&size=200`;
      },
    },
    coverImage: {
      type:    String,
      default: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800',
    },
    status: {
      type:    String,
      enum:    ['active', 'pending', 'suspended'],
      default: 'active',
    },
    favorites: [{ type: mongoose.Schema.ObjectId, ref: 'Recipe' }],
    followers: { type: Number, default: 0 },
    verified:  { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

// Remove password from output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
