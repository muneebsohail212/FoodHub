-- Sample data

INSERT INTO categories (name) VALUES ('Main'), ('Fast Food'), ('Dessert'), ('Drinks');

INSERT INTO menu_items (category_id, name, description, price, image, rating, prep_time) VALUES
((SELECT id FROM categories WHERE name='Main'),      'Chicken Biryani',  'Aromatic basmati rice layered with spiced chicken, fried onions and fresh mint.', 650,  'biryani.svg', 4.8, 30),
((SELECT id FROM categories WHERE name='Fast Food'), 'Beef Burger',      'Juicy grilled beef patty, melted cheese, crisp lettuce and our secret sauce.',     550,  'burger.svg',  4.6, 15),
((SELECT id FROM categories WHERE name='Main'),      'Chicken Karahi',   'Wok-cooked chicken with ripe tomatoes, ginger and green chilies.',                1200, 'karahi.svg',  4.9, 35),
((SELECT id FROM categories WHERE name='Fast Food'), 'Margherita Pizza', 'Stone-baked crust, tomato sauce, mozzarella and fresh basil.',                    900,  'pizza.svg',   4.7, 20),
((SELECT id FROM categories WHERE name='Fast Food'), 'Seekh Kebab Roll', 'Smoky seekh kebab wrapped in a flaky paratha with mint chutney.',                350,  'roll.svg',    4.5, 12),
((SELECT id FROM categories WHERE name='Main'),      'Chicken Handi',    'Creamy, slow-cooked chicken curry served in a traditional clay pot.',             1100, 'handi.svg',   4.7, 35),
((SELECT id FROM categories WHERE name='Dessert'),   'Gulab Jamun',      'Soft milk dumplings soaked in rose-scented sugar syrup (2 pieces).',              180,  'jamun.svg',   4.6, 5),
((SELECT id FROM categories WHERE name='Drinks'),    'Mango Lassi',      'Chilled thick yogurt drink blended with sweet ripe mango.',                       220,  'lassi.svg',   4.8, 5);
