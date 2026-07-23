const { connectDB, getDB } = require('./config/db');
require('dotenv').config();

const destinations = [
    // --- Beach Category (8 destinations: 4 Low, 2 Medium, 2 Luxury) ---
    {
        name: "Radhanagar Beach",
        state: "Andaman and Nicobar Islands",
        city: "Havelock Island",
        image: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80",
        description: "Known for its pristine white sands and turquoise waters, often rated as one of Asia's best beaches.",
        bestTime: "November to April",
        entryFee: 0,
        location: "Havelock Island, Ritchie's Archipelago",
        category: "Beach",
        budget: "Luxury"
    },
    {
        name: "Varkala Beach",
        state: "Kerala",
        city: "Varkala",
        image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        description: "A beautiful beach famous for its unique red cliffs, natural mineral springs, and peaceful atmosphere.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Varkala Cliff, Thiruvananthapuram",
        category: "Beach",
        budget: "Low"
    },
    {
        name: "Baga Beach",
        state: "Goa",
        city: "Baga",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        description: "A lively and energetic beach famous for watersports, nightlife, shacks, and delicious seafood.",
        bestTime: "November to February",
        entryFee: 0,
        location: "Baga Road, North Goa",
        category: "Beach",
        budget: "Medium"
    },
    {
        name: "Puri Beach",
        state: "Odisha",
        city: "Puri",
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80",
        description: "A popular pilgrimage and holiday beach on the Bay of Bengal, known for its fine sands and sand art exhibitions.",
        bestTime: "October to February",
        entryFee: 0,
        location: "Puri Beach Road",
        category: "Beach",
        budget: "Low"
    },
    {
        name: "Gokarna Kudle Beach",
        state: "Karnataka",
        city: "Gokarna",
        image: "https://images.unsplash.com/photo-1604999333679-b86d54738315?auto=format&fit=crop&w=800&q=80",
        description: "A quiet, crescent-shaped beach surrounded by hills, perfect for relaxing walks and sunset viewing.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Kudle Beach Road, Gokarna",
        category: "Beach",
        budget: "Low"
    },
    {
        name: "Alibaug Beach",
        state: "Maharashtra",
        city: "Alibaug",
        image: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
        description: "A black-sand beach offering views of the historic Kolaba Fort and easy weekend getaways.",
        bestTime: "November to March",
        entryFee: 0,
        location: "Alibaug Coast, Raigad",
        category: "Beach",
        budget: "Medium"
    },
    {
        name: "Kovalam Beach",
        state: "Kerala",
        city: "Kovalam",
        image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80",
        description: "An internationally renowned beach with a distinct lighthouse, offering premium wellness resorts and calm waters.",
        bestTime: "September to March",
        entryFee: 0,
        location: "Lighthouse Beach Road, Kovalam",
        category: "Beach",
        budget: "Luxury"
    },
    {
        name: "Mandvi Beach",
        state: "Gujarat",
        city: "Mandvi",
        image: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80",
        description: "A serene, clean beach with windmills and soft golden sand near the historic Vijay Vilas Palace.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Mandvi, Kutch",
        category: "Beach",
        budget: "Low"
    },

    // --- Hill Station Category (7 destinations: 1 Low, 3 Medium, 3 Luxury) ---
    {
        name: "Shimla",
        state: "Himachal Pradesh",
        city: "Shimla",
        image: "https://images.unsplash.com/photo-1597075687490-8f673c6c17f6?auto=format&fit=crop&w=800&q=80",
        description: "The former summer capital of British India, set amidst snow-covered hills and pine forests.",
        bestTime: "March to June",
        entryFee: 0,
        location: "Mall Road, Shimla",
        category: "Hill Station",
        budget: "Medium"
    },
    {
        name: "Ooty",
        state: "Tamil Nadu",
        city: "Ooty",
        image: "https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&w=800&q=80",
        description: "The Queen of Hill Stations, featuring lush tea gardens, colonial bungalow architecture, and serene lakes.",
        bestTime: "October to June",
        entryFee: 0,
        location: "Nilgiri Hills, Ooty",
        category: "Hill Station",
        budget: "Luxury"
    },
    {
        name: "Munnar Hills",
        state: "Kerala",
        city: "Munnar",
        image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80",
        description: "Picturesque valleys filled with endless tea plantations, wild waterfalls, and misty peaks.",
        bestTime: "September to May",
        entryFee: 0,
        location: "Idukki District, Munnar",
        category: "Hill Station",
        budget: "Medium"
    },
    {
        name: "Darjeeling Hills",
        state: "West Bengal",
        city: "Darjeeling",
        image: "https://images.unsplash.com/photo-1555899434-94d1368aa7af?auto=format&fit=crop&w=800&q=80",
        description: "Famous for its premium tea, colonial-era Himalayan railway, and panoramic views of Mount Kanchenjunga.",
        bestTime: "October to December, March to May",
        entryFee: 0,
        location: "Eastern Himalayas, Darjeeling",
        category: "Hill Station",
        budget: "Medium"
    },
    {
        name: "Nainital Lake Resort",
        state: "Uttarakhand",
        city: "Nainital",
        image: "https://images.unsplash.com/photo-1618175338274-1249b6b7a5bb?auto=format&fit=crop&w=800&q=80",
        description: "A popular Himalayan resort town set around a beautiful pear-shaped lake, offering boating and scenic views.",
        bestTime: "March to June",
        entryFee: 0,
        location: "Naini Lake Area, Nainital",
        category: "Hill Station",
        budget: "Low"
    },
    {
        name: "Gulmarg Valley",
        state: "Jammu and Kashmir",
        city: "Gulmarg",
        image: "https://images.unsplash.com/photo-1549194388-f61be84a6e9e?auto=format&fit=crop&w=800&q=80",
        description: "A pristine meadow of flowers in summer that transforms into India's premier ski resort during winter.",
        bestTime: "December to March (Skiing), April to June",
        entryFee: 150,
        location: "Pir Panjal Range, Baramulla",
        category: "Hill Station",
        budget: "Luxury"
    },
    {
        name: "Manali Sanctuary",
        state: "Himachal Pradesh",
        city: "Manali",
        image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80",
        description: "A high-altitude Himalayan resort town known for backpacking, paragliding, rafting, and skiing.",
        bestTime: "October to June",
        entryFee: 0,
        location: "Beas River Valley, Kullu District",
        category: "Hill Station",
        budget: "Luxury"
    },

    // --- Temple Category (7 destinations: 3 Low, 2 Medium, 2 Luxury) ---
    {
        name: "Kashi Vishwanath Temple",
        state: "Uttar Pradesh",
        city: "Varanasi",
        image: "https://images.unsplash.com/photo-1601342600854-47be0f1469e5?auto=format&fit=crop&w=800&q=80",
        description: "One of the most famous Hindu temples, dedicated to Lord Shiva, located on the sacred western bank of the Ganges.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Vishwanath Gali, Varanasi",
        category: "Temple",
        budget: "Low"
    },
    {
        name: "Meenakshi Amman Temple",
        state: "Tamil Nadu",
        city: "Madurai",
        image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
        description: "A historic temple complex celebrated for its breathtaking Dravidian architecture and towering gateway towers (Gopurams).",
        bestTime: "October to March",
        entryFee: 0,
        location: "Madurai Center, Madurai",
        category: "Temple",
        budget: "Low"
    },
    {
        name: "Golden Temple Amritsar",
        state: "Punjab",
        city: "Amritsar",
        image: "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?auto=format&fit=crop&w=800&q=80",
        description: "Harmandir Sahib, the preeminent spiritual site of Sikhism, famous for its gold plating, holy pool, and community kitchen.",
        bestTime: "November to March",
        entryFee: 0,
        location: "Golden Temple Road, Amritsar",
        category: "Temple",
        budget: "Low"
    },
    {
        name: "Vaishno Devi Temple",
        state: "Jammu and Kashmir",
        city: "Katra",
        image: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?auto=format&fit=crop&w=800&q=80",
        description: "A holy cave temple situated in the Trikuta Mountains, drawing millions of pilgrims on a scenic trek.",
        bestTime: "March to October",
        entryFee: 0,
        location: "Trikuta Hills, Katra",
        category: "Temple",
        budget: "Medium"
    },
    {
        name: "Tirupati Balaji Temple",
        state: "Andhra Pradesh",
        city: "Tirupati",
        image: "https://images.unsplash.com/photo-1608958416710-82bcbb7faab2?auto=format&fit=crop&w=800&q=80",
        description: "Venkateswara Temple, one of the wealthiest and most visited religious sites in the world, located atop Tirumala hills.",
        bestTime: "September to March",
        entryFee: 300,
        location: "Tirumala Hills, Chittoor District",
        category: "Temple",
        budget: "Luxury"
    },
    {
        name: "Somnath Jyotirlinga",
        state: "Gujarat",
        city: "Prabhas Patan",
        image: "https://images.unsplash.com/photo-1620321023374-d1a68fbc720d?auto=format&fit=crop&w=800&q=80",
        description: "The first among the twelve holy Jyotirlinga shrines of Lord Shiva, built on the shore of the Arabian Sea.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Somnath Temple Road, Veraval",
        category: "Temple",
        budget: "Medium"
    },
    {
        name: "Akshardham Temple Delhi",
        state: "Delhi",
        city: "New Delhi",
        image: "https://images.unsplash.com/photo-1588615419957-c81219d3ee9c?auto=format&fit=crop&w=800&q=80",
        description: "A grand temple displaying millennia of traditional Hindu culture, spirituality, and ornate stone carving.",
        bestTime: "October to March",
        entryFee: 250,
        location: "Noida Mor, New Delhi",
        category: "Temple",
        budget: "Luxury"
    },

    // --- City Category (8 destinations: 2 Low, 3 Medium, 3 Luxury) ---
    {
        name: "Taj Mahal Agra",
        state: "Uttar Pradesh",
        city: "Agra",
        image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
        description: "An iconic ivory-white marble mausoleum on the south bank of the Yamuna River, and a World Heritage site.",
        bestTime: "October to March",
        entryFee: 50,
        location: "Dharmapuri, Forest Colony, Agra",
        category: "City",
        budget: "Medium"
    },
    {
        name: "Jaipur City Tour",
        state: "Rajasthan",
        city: "Jaipur",
        image: "https://images.unsplash.com/photo-1477584322902-471a53b47417?auto=format&fit=crop&w=800&q=80",
        description: "The Pink City, renowned for its royal forts, ornate palaces, vibrant markets, and colorful heritage.",
        bestTime: "November to February",
        entryFee: 200,
        location: "Amer Fort & Hawa Mahal, Jaipur",
        category: "City",
        budget: "Medium"
    },
    {
        name: "Mumbai Marine Drive",
        state: "Maharashtra",
        city: "Mumbai",
        image: "https://images.unsplash.com/photo-1529250856087-3062a439875a?auto=format&fit=crop&w=800&q=80",
        description: "The financial heart of India, famous for the Gateway of India, heritage buildings, Bollywood, and Marine Drive.",
        bestTime: "October to March",
        entryFee: 0,
        location: "Colaba & Marine Drive, Mumbai",
        category: "City",
        budget: "Luxury"
    },
    {
        name: "Hampi Ruins",
        state: "Karnataka",
        city: "Hampi",
        image: "https://images.unsplash.com/photo-1600100398055-14f9d265539d?auto=format&fit=crop&w=800&q=80",
        description: "A UNESCO World Heritage site consisting of the ruins of the grand medieval Vijayanagara Empire.",
        bestTime: "October to February",
        entryFee: 40,
        location: "Hampi Bazaar, Vijayanagara District",
        category: "City",
        budget: "Low"
    },
    {
        name: "Hyderabad Charminar",
        state: "Telangana",
        city: "Hyderabad",
        image: "https://images.unsplash.com/photo-1605007493699-af65834f8a00?auto=format&fit=crop&w=800&q=80",
        description: "The City of Pearls, combining heritage sites like Charminar and Golconda Fort with a booming IT hub.",
        bestTime: "October to March",
        entryFee: 50,
        location: "Charminar Area, Hyderabad",
        category: "City",
        budget: "Medium"
    },
    {
        name: "Kolkata City",
        state: "West Bengal",
        city: "Kolkata",
        image: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80",
        description: "The cultural capital of India, displaying grand colonial architecture, iconic yellow cabs, and tramways.",
        bestTime: "October to February",
        entryFee: 0,
        location: "Victoria Memorial, Kolkata",
        category: "City",
        budget: "Low"
    },
    {
        name: "Udaipur City Palace",
        state: "Rajasthan",
        city: "Udaipur",
        image: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80",
        description: "The Venice of the East, famed for its shimmering lakes, grand palaces, and romantic heritage hotels.",
        bestTime: "September to March",
        entryFee: 200,
        location: "Lake Pichola & City Palace, Udaipur",
        category: "City",
        budget: "Luxury"
    },
    {
        name: "Bangalore Silicon Valley",
        state: "Karnataka",
        city: "Bangalore",
        image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
        description: "The high-tech hub of India, known for its beautiful botanical parks, vibrant microbreweries, and pleasant weather.",
        bestTime: "Throughout the year",
        entryFee: 0,
        location: "Cubbon Park & MG Road, Bangalore",
        category: "City",
        budget: "Luxury"
    }
];

async function seed() {
    try {
        await connectDB();
        const db = getDB();
        const placesCollection = db.collection("places");

        console.log(`Checking existing places in database...`);
        let insertedCount = 0;
        let skippedCount = 0;

        for (const dest of destinations) {
            const existing = await placesCollection.findOne({ name: dest.name });
            if (!existing) {
                await placesCollection.insertOne({
                    ...dest,
                    createdAt: new Date()
                });
                insertedCount++;
                console.log(`[INSERTED] ${dest.name} (${dest.state}) - ${dest.category} / ${dest.budget}`);
            } else {
                skippedCount++;
                console.log(`[SKIPPED] ${dest.name} already exists`);
            }
        }

        console.log(`\nSeeding completed successfully!`);
        console.log(`Inserted: ${insertedCount}`);
        console.log(`Skipped (already exist): ${skippedCount}`);
        
        process.exit(0);
    } catch (error) {
        console.error("Error running seed script:", error);
        process.exit(1);
    }
}

seed();
