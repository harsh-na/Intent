const { z } = require('zod');

const updateProfileSchema = z.object({
  profile_picture: z.string().url({ message: 'Profile picture must be a valid URL' }).optional().nullable(),
  age: z.number().int().min(18, { message: 'Age must be at least 18' }).max(120, { message: 'Age must be realistic' }).optional(),
  gender: z.string().trim().min(1, { message: 'Gender cannot be empty' }).optional(),
  dietary_preference: z.string().trim().optional().nullable(),
  smoking_preference: z.string().trim().optional().nullable(),
  drinking_preference: z.string().trim().optional().nullable(),
  locality: z.string({ required_error: 'Locality is required' }).trim().min(1, { message: 'Locality is required' }),
  bio: z.string().max(500, { message: 'Bio cannot exceed 500 characters' }).optional().nullable(),
  interests: z.array(z.string()).optional(),
});

module.exports = {
  updateProfileSchema,
};
