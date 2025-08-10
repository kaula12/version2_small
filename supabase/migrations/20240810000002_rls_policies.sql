-- Enable Row Level Security on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user has access to business
CREATE OR REPLACE FUNCTION public.user_has_business_access(business_id UUID, required_role user_role DEFAULT 'viewer')
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.business_users bu
        JOIN public.businesses b ON bu.business_id = b.id
        WHERE (b.id = $1 OR bu.business_id = $1)
        AND bu.user_id = auth.uid()
        AND bu.is_active = true
        AND (
            b.owner_id = auth.uid() OR
            (required_role = 'viewer') OR
            (required_role = 'cashier' AND bu.role IN ('cashier', 'manager', 'owner')) OR
            (required_role = 'manager' AND bu.role IN ('manager', 'owner')) OR
            (required_role = 'owner' AND bu.role = 'owner')
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users policies
CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Businesses policies
CREATE POLICY "Business owners can manage their businesses" ON public.businesses
    FOR ALL USING (owner_id = auth.uid());

CREATE POLICY "Business users can view their businesses" ON public.businesses
    FOR SELECT USING (
        owner_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.business_users bu
            WHERE bu.business_id = id AND bu.user_id = auth.uid() AND bu.is_active = true
        )
    );

-- Locations policies
CREATE POLICY "Business members can manage locations" ON public.locations
    FOR ALL USING (user_has_business_access(business_id, 'manager'));

CREATE POLICY "Business members can view locations" ON public.locations
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Business users policies
CREATE POLICY "Business owners can manage staff" ON public.business_users
    FOR ALL USING (user_has_business_access(business_id, 'owner'));

CREATE POLICY "Business members can view staff" ON public.business_users
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Suppliers policies
CREATE POLICY "Business members can manage suppliers" ON public.suppliers
    FOR ALL USING (user_has_business_access(business_id, 'manager'));

CREATE POLICY "Business members can view suppliers" ON public.suppliers
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Categories policies
CREATE POLICY "Business members can manage categories" ON public.categories
    FOR ALL USING (user_has_business_access(business_id, 'manager'));

CREATE POLICY "Business members can view categories" ON public.categories
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Products policies
CREATE POLICY "Business members can manage products" ON public.products
    FOR ALL USING (user_has_business_access(business_id, 'manager'));

CREATE POLICY "Business members can view products" ON public.products
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Stock levels policies
CREATE POLICY "Business members can manage stock" ON public.stock_levels
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id AND user_has_business_access(p.business_id, 'cashier')
        )
    );

CREATE POLICY "Business members can view stock" ON public.stock_levels
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id AND user_has_business_access(p.business_id, 'viewer')
        )
    );

-- Inventory transactions policies
CREATE POLICY "Business members can create inventory transactions" ON public.inventory_transactions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id AND user_has_business_access(p.business_id, 'cashier')
        )
    );

CREATE POLICY "Business members can view inventory transactions" ON public.inventory_transactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id AND user_has_business_access(p.business_id, 'viewer')
        )
    );

-- Customers policies
CREATE POLICY "Business members can manage customers" ON public.customers
    FOR ALL USING (user_has_business_access(business_id, 'cashier'));

CREATE POLICY "Business members can view customers" ON public.customers
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Sales policies
CREATE POLICY "Business members can create sales" ON public.sales
    FOR INSERT WITH CHECK (user_has_business_access(business_id, 'cashier'));

CREATE POLICY "Business members can view sales" ON public.sales
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

CREATE POLICY "Business managers can update sales" ON public.sales
    FOR UPDATE USING (user_has_business_access(business_id, 'manager'));

-- Sale items policies
CREATE POLICY "Business members can manage sale items" ON public.sale_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.sales s
            WHERE s.id = sale_id AND user_has_business_access(s.business_id, 'cashier')
        )
    );

CREATE POLICY "Business members can view sale items" ON public.sale_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.sales s
            WHERE s.id = sale_id AND user_has_business_access(s.business_id, 'viewer')
        )
    );

-- Expenses policies
CREATE POLICY "Business members can create expenses" ON public.expenses
    FOR INSERT WITH CHECK (user_has_business_access(business_id, 'cashier'));

CREATE POLICY "Business members can view expenses" ON public.expenses
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

CREATE POLICY "Business managers can update expenses" ON public.expenses
    FOR UPDATE USING (user_has_business_access(business_id, 'manager'));

-- Payment records policies
CREATE POLICY "Business members can manage payment records" ON public.payment_records
    FOR ALL USING (user_has_business_access(business_id, 'cashier'));

CREATE POLICY "Business members can view payment records" ON public.payment_records
    FOR SELECT USING (user_has_business_access(business_id, 'viewer'));

-- Sync operations policies
CREATE POLICY "Users can manage their own sync operations" ON public.sync_operations
    FOR ALL USING (user_id = auth.uid() AND user_has_business_access(business_id, 'viewer'));

-- Audit log policies
CREATE POLICY "Business owners can view audit logs" ON public.audit_log
    FOR SELECT USING (user_has_business_access(business_id, 'owner'));

-- Create function to automatically add user to their business
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, phone, full_name)
    VALUES (NEW.id, NEW.phone, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update stock levels after inventory transactions
CREATE OR REPLACE FUNCTION public.update_stock_level()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.stock_levels (product_id, location_id, quantity, last_updated)
    VALUES (NEW.product_id, NEW.location_id, NEW.quantity_change, NOW())
    ON CONFLICT (product_id, location_id)
    DO UPDATE SET
        quantity = stock_levels.quantity + NEW.quantity_change,
        last_updated = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for stock level updates
CREATE TRIGGER on_inventory_transaction_created
    AFTER INSERT ON public.inventory_transactions
    FOR EACH ROW EXECUTE FUNCTION public.update_stock_level();

-- Function to create inventory transactions for sales
CREATE OR REPLACE FUNCTION public.create_sale_inventory_transactions()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.inventory_transactions (
        product_id, location_id, user_id, type, quantity_change,
        unit_cost, reference_id, reference_type, created_at
    )
    SELECT
        si.product_id,
        NEW.location_id,
        NEW.user_id,
        'sale',
        -si.quantity, -- Negative for stock reduction
        p.cost_price,
        NEW.id,
        'sale',
        NEW.created_at
    FROM public.sale_items si
    JOIN public.products p ON si.product_id = p.id
    WHERE si.sale_id = NEW.id AND p.track_inventory = true;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for sale inventory transactions
CREATE TRIGGER on_sale_created
    AFTER INSERT ON public.sales
    FOR EACH ROW EXECUTE FUNCTION public.create_sale_inventory_transactions();

