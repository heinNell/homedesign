# Home Design Suite - Supabase Migrations

This folder contains all the SQL migration files needed to set up the Home Design Suite database in Supabase.

## Prerequisites

1. A Supabase project (create one at [supabase.com](https://supabase.com))
2. Access to the Supabase Dashboard SQL Editor

## Migration Files

Run these files **in order** through the Supabase Dashboard SQL Editor:

| Order | File                         | Description                                                         |
| ----- | ---------------------------- | ------------------------------------------------------------------- |
| 1     | `001_initial_schema.sql`     | Creates all tables, enums, indexes, and triggers                    |
| 2     | `002_row_level_security.sql` | Sets up Row Level Security (RLS) policies                           |
| 3     | `003_seed_data.sql`          | Inserts initial seed data (materials, furniture, plants, templates) |
| 4     | `004_storage_setup.sql`      | Creates storage buckets and their policies                          |
| 5     | `005_functions.sql`          | Creates database helper functions                                   |

## How to Run

### Option 1: Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New query**
4. Copy and paste the contents of each migration file in order
5. Click **Run** for each file
6. Wait for "Success" message before proceeding to the next file

### Option 2: Supabase CLI

If you have the Supabase CLI installed:

```bash
# Link to your project
npx supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
npx supabase db push
```

## Database Schema Overview

### Core Tables

- **users** - User accounts with auth information
- **sessions** - JWT session tokens
- **projects** - Main project container
- **designs** - Floor plans and architectural designs
- **floors** - Building floors within designs
- **rooms** - Individual rooms within floors

### Planning Tables

- **land_plans** - Land preparation and site plans
- **land_features** - Features on land plans
- **garden_plans** - Garden layout designs
- **garden_plan_plants** - Plants placed in gardens

### Reference Tables

- **materials** - Building materials catalog
- **furniture_items** - Furniture catalog
- **plants** - Plant database
- **templates** - Reusable design templates

### Supporting Tables

- **documents** - Uploaded project documents
- **design_versions** - Version history for designs
- **project_collaborators** - Shared project access

## Environment Configuration

After running migrations, update your `.env` file:

```env
# Supabase Configuration
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database URL (from Supabase dashboard -> Settings -> Database)
DATABASE_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
```

## Row Level Security (RLS)

All tables have RLS enabled. Key policies:

- Users can only access their own data
- Project collaborators can view shared projects
- Public templates are visible to all authenticated users
- Materials, furniture, and plants are publicly readable

## Storage Buckets

The following storage buckets are created:

| Bucket               | Purpose                  | Public |
| -------------------- | ------------------------ | ------ |
| `project-thumbnails` | Project preview images   | ✅     |
| `design-thumbnails`  | Design preview images    | ✅     |
| `user-avatars`       | User profile pictures    | ✅     |
| `documents`          | Project documents        | ❌     |
| `design-exports`     | Exported PDFs and images | ❌     |

## Database Functions

Helper functions available:

- `get_user_project_count(user_id)` - Count user's projects
- `get_project_stats(project_id)` - Get project statistics
- `calculate_design_area(design_id)` - Calculate total room area
- `get_room_breakdown(design_id)` - Room type breakdown
- `search_templates(...)` - Search public templates
- `get_plants_by_requirements(...)` - Filter plants by conditions
- `duplicate_design(design_id, name)` - Clone a design
- `get_user_dashboard(user_id)` - Dashboard data aggregation
- `cleanup_expired_sessions()` - Remove old sessions

## Troubleshooting

### "Permission denied" errors

- Make sure RLS is properly configured
- Check that the user is authenticated
- Verify the JWT token is valid

### "Relation does not exist" errors

- Run migrations in the correct order
- Check for typos in table names

### Storage bucket errors

- Ensure the storage extension is enabled
- Run `004_storage_setup.sql` after schema migrations

## Resetting the Database

To completely reset and start fresh:

```sql
-- WARNING: This deletes ALL data!
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;
```

Then run all migrations again in order.

## Support

For issues with:

- **Supabase**: Check [Supabase Docs](https://supabase.com/docs)
- **Application**: Open an issue in the repository
