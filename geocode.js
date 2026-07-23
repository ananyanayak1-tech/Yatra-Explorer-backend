const { connectDB, getDB } = require('./config/db');
const https = require('https');
require('dotenv').config();

// Helper for delay
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// Custom https fetch JSON helper to ensure User-Agent headers are sent correctly and not stripped
function fetchJson(url, headers = {}) {
    return new Promise((resolve, reject) => {
        // Ensure keys are correctly formatted
        const options = {
            headers: {
                ...headers
            }
        };
        https.get(url, options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    headers: res.headers,
                    body: data
                });
            });
        }).on('error', (err) => {
            reject(err);
        });
    });
}

// Geocode helper supporting Nominatim + Photon fallback
async function geocodeAddress(searchQuery) {
    const requestHeaders = {
        'User-Agent': 'TouristPlacesExplorer/1.0 (contact: travelapp@example.com)',
        'Accept': 'application/json'
    };

    console.log("  Request Headers:", JSON.stringify(requestHeaders, null, 2));

    // 1. Try Nominatim
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=1`;
    console.log(`  [Nominatim] Querying URL: ${nominatimUrl}`);
    
    try {
        const response = await fetchJson(nominatimUrl, requestHeaders);
        console.log("  [Nominatim] API response status:", response.status);

        if (response.status === 200) {
            const results = JSON.parse(response.body);
            if (results && results.length > 0) {
                const lat = parseFloat(results[0].lat);
                const lon = parseFloat(results[0].lon);
                return { lat, lon, source: 'Nominatim' };
            } else {
                console.log("  [Nominatim] No results found.");
            }
        } else {
            console.error(`  [Nominatim] Request failed (HTTP ${response.status})`);
            console.error(`  [Nominatim] Response Body:`, response.body);
        }
    } catch (err) {
        console.error(`  [Nominatim] Error encountered:`, err.message);
    }

    // Add a 1s delay before hitting fallback to respect rate limits
    await delay(1000);

    // 2. Try Photon API Fallback (Komoot-hosted OSM search, very relaxed keyless limits)
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=1`;
    console.log(`  [Photon Fallback] Querying URL: ${photonUrl}`);

    try {
        const response = await fetchJson(photonUrl, requestHeaders);
        console.log("  [Photon Fallback] API response status:", response.status);

        if (response.status === 200) {
            const result = JSON.parse(response.body);
            if (result && result.features && result.features.length > 0) {
                // GeoJSON format: coordinates are array [longitude, latitude]
                const lon = result.features[0].geometry.coordinates[0];
                const lat = result.features[0].geometry.coordinates[1];
                return { lat, lon, source: 'Photon' };
            } else {
                console.log("  [Photon Fallback] No results found.");
            }
        } else {
            console.error(`  [Photon Fallback] Request failed (HTTP ${response.status})`);
            console.error(`  [Photon Fallback] Response Body:`, response.body);
        }
    } catch (err) {
        console.error(`  [Photon Fallback] Error encountered:`, err.message);
    }

    return null;
}

async function runGeocoding() {
    try {
        await connectDB();
        const db = getDB();
        const placesCollection = db.collection("places");

        // Fetch places that do not have both latitude and longitude
        const query = {
            $or: [
                { latitude: { $exists: false } },
                { longitude: { $exists: false } },
                { latitude: null },
                { longitude: null }
            ]
        };

        const placesToGeocode = await placesCollection.find(query).toArray();

        console.log(`Found ${placesToGeocode.length} places needing geocoding.`);

        for (let i = 0; i < placesToGeocode.length; i++) {
            const place = placesToGeocode[i];
            
            // Construct search queries
            let searchQuery = place.location;
            if (!searchQuery) {
                searchQuery = `${place.name}, ${place.state}, India`;
            } else if (!searchQuery.toLowerCase().includes("india")) {
                searchQuery = `${searchQuery}, India`;
            }

            console.log(`\n[${i + 1}/${placesToGeocode.length}] Geocoding: "${place.name}"`);

            let coords = await geocodeAddress(searchQuery);

            // Fallback query if coordinates were not found
            if (!coords) {
                const fallbackQuery = `${place.name}, ${place.state}, India`;
                console.log(`  Primary query failed. Retrying with fallback: "${fallbackQuery}"`);
                await delay(1000);
                coords = await geocodeAddress(fallbackQuery);
            }

            if (coords) {
                await placesCollection.updateOne(
                    { _id: place._id },
                    {
                        $set: {
                            latitude: coords.lat,
                            longitude: coords.lon
                        }
                    }
                );
                console.log(`  Success (via ${coords.source}): Lat ${coords.lat}, Lon ${coords.lon}`);
            } else {
                console.error(`  Could not geocode "${place.name}" after trying all methods.`);
            }

            // Always wait 1 second to respect geocoding policies
            await delay(1000);
        }

        console.log("\nGeocoding validation process finished.");
        process.exit(0);
    } catch (error) {
        console.error("Geocoding script error:", error);
        process.exit(1);
    }
}

runGeocoding();
