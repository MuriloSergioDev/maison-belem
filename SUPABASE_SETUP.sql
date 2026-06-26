-- ============================================================
-- EXECUTE NO SUPABASE SQL EDITOR ANTES DE RODAR O PROJETO
-- ============================================================

-- 1. Tabela de perfis de clientes do storefront
CREATE TABLE IF NOT EXISTS customer_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view own profile" ON customer_profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Customers can update own profile" ON customer_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "New customer can create profile" ON customer_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- 2. Tabela de pedidos
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES auth.users(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes TEXT,
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES items(id) NOT NULL,
  item_name TEXT NOT NULL,
  item_price DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Customers can view own orders" ON orders
  FOR SELECT TO authenticated USING (auth.uid() = customer_id);
CREATE POLICY "Anyone can create order items" ON order_items
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Customers can view own order items" ON order_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid()));

-- 3. Acesso anônimo (visitantes) ao catálogo público
CREATE POLICY "Public can view published items" ON items
  FOR SELECT TO anon
  USING (status = 'in_stock' AND published = true);

CREATE POLICY "Public can view item images" ON item_images
  FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM items
    WHERE items.id = item_images.item_id
    AND items.status = 'in_stock'
    AND items.published = true
  ));

CREATE POLICY "Public can view categories" ON categories
  FOR SELECT TO anon USING (true);

-- 4. Adicionar coluna published em items caso não exista
ALTER TABLE items ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT false;
