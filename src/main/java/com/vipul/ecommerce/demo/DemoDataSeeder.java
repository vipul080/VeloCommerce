package com.vipul.ecommerce.demo;

import com.vipul.ecommerce.entity.Product;
import com.vipul.ecommerce.entity.Role;
import com.vipul.ecommerce.entity.User;
import com.vipul.ecommerce.repository.ProductRepository;
import com.vipul.ecommerce.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Prepares a public demo: creates the shared demo customer and fills the
 * catalogue with sample products and photos. Products seeded by an earlier
 * version are updated in place (matched by their old name) so they gain photos.
 * Runs only when app.demo.enabled=true.
 */
@Component
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
public class DemoDataSeeder implements CommandLineRunner {

    public static final String DEMO_EMAIL = "demo@velocommerce.app";

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    // Product photos from Unsplash (free to use under the Unsplash License).
    private static final String PHOTO = "https://images.unsplash.com/photo-%s?w=800&h=800&fit=crop&auto=format&q=75";

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(UserRepository userRepository,
                          ProductRepository productRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.findByEmail(DEMO_EMAIL).isEmpty()) {
            // The demo account is entered through /api/users/demo-login only,
            // so its password is random and never shared.
            userRepository.save(new User(
                    "Demo Shopper",
                    DEMO_EMAIL,
                    passwordEncoder.encode(UUID.randomUUID().toString()),
                    Role.CUSTOMER
            ));
            log.info("Created demo user {}", DEMO_EMAIL);
        }

        boolean emptyCatalogue = productRepository.count() == 0;
        LocalDateTime now = LocalDateTime.now();
        int created = 0;
        int updated = 0;

        for (SampleProduct sample : sampleProducts()) {
            Optional<Product> existing = productRepository.findFirstByName(sample.name())
                    .or(() -> sample.previousName() == null
                            ? Optional.empty()
                            : productRepository.findFirstByName(sample.previousName()));

            if (existing.isPresent()) {
                Product product = existing.get();
                if (product.getImageUrl() == null) {
                    product.setName(sample.name());
                    product.setDescription(sample.description());
                    product.setCategory(sample.category());
                    product.setImageUrl(sample.imageUrl());
                    product.setUpdatedAt(now);
                    updated++;
                }
            } else if (emptyCatalogue) {
                Product product = new Product(sample.name(), sample.description(),
                        new BigDecimal(sample.price()), sample.stock(), sample.category(), now, now);
                product.setImageUrl(sample.imageUrl());
                productRepository.save(product);
                created++;
            }
        }

        if (created + updated > 0) {
            log.info("Demo catalogue: {} products created, {} updated with photos", created, updated);
        }
    }

    private record SampleProduct(String name, String previousName, String description,
                                 String price, int stock, String category, String photoId) {
        String imageUrl() {
            return PHOTO.formatted(photoId);
        }
    }

    private static List<SampleProduct> sampleProducts() {
        return List.of(
                // electronics
                new SampleProduct("Aero Wireless Headphones", null,
                        "Over-ear Bluetooth headphones with active noise cancelling and 40-hour battery life.",
                        "7999.00", 120, "electronics", "1505740420928-5e560c06d30e"),
                new SampleProduct("Pulse Smartwatch", null,
                        "AMOLED fitness watch with heart-rate, SpO2 and sleep tracking. Water resistant to 50 m.",
                        "5499.00", 90, "electronics", "1546868871-7041f2a55e12"),
                new SampleProduct("Buds Pro Wireless Earbuds", "Volt 20,000 mAh Power Bank",
                        "True wireless earbuds with noise cancelling, transparency mode and a pocket charging case.",
                        "3499.00", 200, "electronics", "1590658268037-6bf12165a8df"),
                new SampleProduct("Echo Studio Bookshelf Speaker", "Echo Mini Bluetooth Speaker",
                        "Compact powered speaker with a 5-inch woofer, Bluetooth 5.3 and warm, room-filling sound.",
                        "4999.00", 150, "electronics", "1531104985437-603d6490e6d4"),
                new SampleProduct("Slim Wireless Keyboard", "Glide Mechanical Keyboard",
                        "Low-profile rechargeable keyboard with quiet scissor keys. Pairs with up to three devices.",
                        "2999.00", 80, "electronics", "1587829741301-dc798b83add3"),
                // fashion
                new SampleProduct("Classic Denim Jacket", null,
                        "Mid-wash cotton denim jacket with a relaxed fit and metal buttons.",
                        "2999.00", 70, "fashion", "1551537482-f2075a1d41f2"),
                new SampleProduct("Everyday Cotton T-Shirt", "Everyday Cotton T-Shirt (Pack of 3)",
                        "Soft 100% cotton crew-neck tee with a clean, regular fit.",
                        "599.00", 250, "fashion", "1521572163474-6864f9cf17ab"),
                new SampleProduct("Handcrafted Leather Wallet", "Stride Running Shoes",
                        "Full-grain leather bifold with six card slots. Ages beautifully with use.",
                        "1499.00", 110, "fashion", "1627123424574-724758594e93"),
                new SampleProduct("Urban Laptop Backpack", "Canvas Weekender Bag",
                        "Water-resistant 22 L backpack with a padded 15.6-inch laptop sleeve.",
                        "2199.00", 60, "fashion", "1553062407-98eeb64c6a62"),
                // home
                new SampleProduct("Barista Ceramic Cup Set", "Ceramic Pour-Over Coffee Set",
                        "Two hand-glazed 300 ml cups for lattes and cappuccinos.",
                        "1299.00", 85, "home", "1495474472287-4d71bcdd2085"),
                new SampleProduct("Cloud Soft Pillow", "Linen Cushion Covers (Set of 2)",
                        "Hotel-style microfibre pillow with medium support and a breathable cotton cover.",
                        "999.00", 180, "home", "1584100936595-c0654b55a2e2"),
                new SampleProduct("Nordic Desk Lamp", "Warm Glow Desk Lamp",
                        "Steel-shade lamp with an adjustable arm and warm LED bulb.",
                        "1799.00", 140, "home", "1507473885765-e6ed057f782c"),
                new SampleProduct("Enamelled Cast Iron Casserole", "Cast Iron Skillet 26 cm",
                        "24 cm Dutch oven for slow cooking, braising and baking bread. Oven safe to 250 °C.",
                        "3999.00", 75, "home", "1590794056226-79ef3a8147e1"),
                // books
                new SampleProduct("Startup Founder's Reading Bundle", "Clean Code",
                        "A hand-picked stack of business and startup books for aspiring founders.",
                        "2499.00", 300, "books", "1512820790803-83ca734da794"),
                new SampleProduct("Modern Poetry Collection", "Designing Data-Intensive Applications",
                        "Contemporary poetry on love, loss and healing. Paperback.",
                        "399.00", 160, "books", "1544947950-fa07a98d237f"),
                new SampleProduct("Classic Literature Box Set", "Atomic Habits",
                        "Ten timeless novels in a hardcover collector's edition.",
                        "3299.00", 280, "books", "1532012197267-da84d127e765"),
                // sports
                new SampleProduct("Yoga Mat Pro 6 mm", null,
                        "Non-slip TPE mat with alignment lines and a carry strap.",
                        "1199.00", 130, "sports", "1601925260368-ae2f83cf8b7f"),
                new SampleProduct("Adjustable Dumbbells 2 x 10 kg", null,
                        "Quick-lock dumbbell set with chrome handles and cast-iron plates.",
                        "3299.00", 45, "sports", "1583454110551-21f2fa2afe61"),
                new SampleProduct("Insulated Steel Bottle 1 L", null,
                        "Keeps drinks cold for 24 hours and hot for 12. Leak-proof lid.",
                        "899.00", 220, "sports", "1602143407151-7111542de6e8")
        );
    }
}
