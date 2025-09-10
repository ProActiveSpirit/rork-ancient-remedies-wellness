-- Function to add points to a user
CREATE OR REPLACE FUNCTION add_user_points(user_id UUID, points_to_add INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE users 
  SET points = points + points_to_add,
      updated_at = NOW()
  WHERE id = user_id;
END;
$$; 