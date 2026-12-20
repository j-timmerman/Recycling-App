/** Row of recycling_app_user_profiles. `id` is the profile id, distinct from the auth user id. */
export interface Profile {
  id: string;
  username: string | null;
  role: string;
  created_at: string;
}

/** Row of recycling_app_submitted_items joined with recycling_app_material_info; shape must match the select in submissionService. */
export interface Submission {
  id: string;
  /** Profile id (not auth user id). */
  user_id: string;
  image_url: string;
  material_type: string | null;
  item_description: string | null;
  created_at: string;
  material: {
    display_name: string;
    is_generally_recyclable: boolean | null;
    instructions: string | null;
    source_url: string | null;
  } | null;
}
