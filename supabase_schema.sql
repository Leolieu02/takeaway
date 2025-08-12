-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.menu_categories (
  restaurant_id uuid,
  name character varying NOT NULL,
  description text,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  order integer DEFAULT 0,
  CONSTRAINT menu_categories_pkey PRIMARY KEY (id),
  CONSTRAINT menu_categories_restaurant_id_fkey FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id)
);
CREATE TABLE public.menu_items (
  drink_options jsonb DEFAULT '[]'::jsonb,
  allow_special_requests boolean DEFAULT false,
  restaurant_id uuid,
  category_id uuid,
  name character varying NOT NULL,
  description text,
  price numeric NOT NULL,
  image_url text,
  allergens ARRAY,
  dietary_tags ARRAY,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  is_available boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  order_index integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  estimated_time integer,
  category character varying,
  sizes jsonb DEFAULT '[]'::jsonb,
  spice_levels jsonb DEFAULT '[]'::jsonb,
  customizations jsonb DEFAULT '[]'::jsonb,
  CONSTRAINT menu_items_pkey PRIMARY KEY (id),
  CONSTRAINT menu_items_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.menu_categories(id),
  CONSTRAINT menu_items_restaurant_id_fkey FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id)
);
CREATE TABLE public.order_items (
  order_id uuid,
  menu_item_id uuid,
  item_name character varying NOT NULL,
  item_description text,
  item_price numeric NOT NULL,
  special_instructions text,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT order_items_pkey PRIMARY KEY (id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id),
  CONSTRAINT order_items_menu_item_id_fkey FOREIGN KEY (menu_item_id) REFERENCES public.menu_items(id)
);
CREATE TABLE public.orders (
  restaurant_id uuid,
  customer_name character varying NOT NULL,
  customer_email character varying,
  customer_phone character varying,
  delivery_address text,
  subtotal numeric NOT NULL,
  total_amount numeric NOT NULL,
  payment_method character varying,
  stripe_payment_intent_id text,
  notes text,
  estimated_ready_time timestamp with time zone,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_type character varying DEFAULT 'takeaway'::character varying,
  status character varying DEFAULT 'pending'::character varying,
  delivery_fee numeric DEFAULT 0,
  tax_amount numeric DEFAULT 0,
  payment_status character varying DEFAULT 'pending'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_restaurant_id_fkey FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id)
);
CREATE TABLE public.restaurant_users (
  restaurant_id uuid,
  user_id uuid,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  role character varying DEFAULT 'owner'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT restaurant_users_pkey PRIMARY KEY (id),
  CONSTRAINT restaurant_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT restaurant_users_restaurant_id_fkey FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id)
);
CREATE TABLE public.restaurants (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  is_live boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  owner_id uuid,
  name character varying NOT NULL,
  description text,
  address text NOT NULL,
  phone character varying,
  email character varying,
  opening_hours text,
  slug character varying NOT NULL UNIQUE,
  logo_url text,
  cover_image_url text,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT restaurants_pkey PRIMARY KEY (id),
  CONSTRAINT restaurants_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES auth.users(id)
);