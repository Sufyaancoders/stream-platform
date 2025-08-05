const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const bcrypt = require('bcrypt');
const userSchema = new mongoose.Schema({
  fullname: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
    profilePicture: {
    type: String,
    default: "",
  },
  bio: {
    type: String,
    default: '',
  },
  nativeLanguage: {
    type: String,
    trim: true
  },
  learning: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true,
    default: ''
  },
  isOnboard: {
    type: Boolean,
    default: true
  },
  friends: {
    type: [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    
  }
},{timestamps: true});

// Middleware to hash password before saving
userSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    next();
}, (error) => {
    console.error('Error hashing password:', error);
    next(error);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
}



module.exports = mongoose.model('User', userSchema);