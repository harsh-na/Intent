const { z } = require('zod');

const CATEGORIES = [
  'Food Sharing',
  'Delivery Sharing',
  'Roommate',
  'Cab Sharing',
  'Study Partner',
  'Gym Partner',
  'Miscellaneous',
];

// Sub-schemas for category_details validation
const foodSharingSchema = z.object({
  dish_name: z.string().trim().min(1, 'Dish name is required for Food Sharing'),
  cost_split: z.string().or(z.number()).refine(val => !!val, 'Cost split is required'),
  people_needed: z.number().int().positive('People needed must be at least 1'),
});

const deliverySharingSchema = z.object({
  store_name: z.string().trim().min(1, 'Store name is required for Delivery Sharing'),
  amount_needed: z.number().positive('Amount needed must be positive'),
  platform: z.string().trim().min(1, 'Platform name is required'),
});

const roommateSchema = z.object({
  budget: z.string().or(z.number()).refine(val => !!val, 'Budget is required'),
  food_preference: z.string().trim().min(1, 'Food preference is required'),
  smoking_preference: z.string().trim().min(1, 'Smoking preference is required'),
  gender_preference: z.string().trim().min(1, 'Gender preference is required'),
});

const cabSharingSchema = z.object({
  pickup_location: z.string().trim().min(1, 'Pickup location is required'),
  destination: z.string().trim().min(1, 'Destination is required'),
  departure_time: z.string().trim().min(1, 'Departure time is required'),
});

const studyPartnerSchema = z.object({
  subject: z.string().trim().min(1, 'Subject is required'),
  duration: z.string().or(z.number()).refine(val => !!val, 'Duration is required'),
  mode: z.enum(['online', 'in-person', 'Online', 'In-person', 'In-Person', 'offline', 'Offline', 'hybrid', 'Hybrid']),
});

const gymPartnerSchema = z.object({
  gym_name: z.string().trim().min(1, 'Gym name is required'),
  preferred_timing: z.string().trim().min(1, 'Preferred timing is required'),
});

// Main creation schema with custom refinement
const createIntentSchema = z.object({
  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  }),
  title: z.string().trim().min(5, 'Title must be at least 5 characters long').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long').max(1000, 'Description cannot exceed 1000 characters'),
  location: z.string().trim().min(1, 'Location is required'),
  expires_at: z.string().optional(),
  category_details: z.record(z.any()).optional().default({}),
}).superRefine((data, ctx) => {
  const { category, category_details } = data;

  let validator;
  switch (category) {
    case 'Food Sharing':
      validator = foodSharingSchema;
      break;
    case 'Delivery Sharing':
      validator = deliverySharingSchema;
      break;
    case 'Roommate':
      validator = roommateSchema;
      break;
    case 'Cab Sharing':
      validator = cabSharingSchema;
      break;
    case 'Study Partner':
      validator = studyPartnerSchema;
      break;
    case 'Gym Partner':
      validator = gymPartnerSchema;
      break;
    case 'Miscellaneous':
      // No specific fields required for Miscellaneous
      return;
    default:
      return;
  }

  const result = validator.safeParse(category_details);
  if (!result.success) {
    result.error.errors.forEach((err) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category_details', ...err.path],
        message: err.message,
      });
    });
  }
});

// Update schema (making fields optional, but if updated, they must be valid)
const updateIntentSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters long').max(100, 'Title cannot exceed 100 characters').optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long').max(1000, 'Description cannot exceed 1000 characters').optional(),
  location: z.string().trim().min(1, 'Location is required').optional(),
  expires_at: z.string().optional(),
  category_details: z.record(z.any()).optional(),
});

module.exports = {
  createIntentSchema,
  updateIntentSchema,
  CATEGORIES,
};
