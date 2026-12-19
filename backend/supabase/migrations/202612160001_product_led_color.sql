-- Add optional LED box glow color (R,G,B) per product.
alter table public.products
  add column if not exists led_color text
  check (led_color is null or led_color ~ '^\d{1,3},\d{1,3},\d{1,3}$');
