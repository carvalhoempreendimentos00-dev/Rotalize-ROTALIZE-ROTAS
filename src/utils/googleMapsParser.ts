// Utility to parse Google Maps links and extract address information
export interface ParsedGoogleMapsData {
  coordinates?: [number, number]; // [lng, lat] format for Mapbox
  address?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  placeId?: string;
  placeName?: string;
}

export const parseGoogleMapsLink = async (url: string): Promise<ParsedGoogleMapsData | null> => {
  try {
    console.log('🔍 Parsing Google Maps link:', url);
    
    // Clean and normalize URL
    let cleanUrl = url.trim();
    if (!cleanUrl.includes('google.com/maps') && !cleanUrl.includes('maps.app.goo.gl') && !cleanUrl.includes('goo.gl/maps')) {
      throw new Error('URL não é um link válido do Google Maps');
    }

    let coordinates: [number, number] | undefined;
    let address: string | undefined;
    let placeId: string | undefined;
    let placeName: string | undefined;

    // Pattern 1: Most precise coordinates from URL parameters (3d/4d format)
    // Google Maps: 3d = latitude, 4d = longitude
    const preciseCoords3dMatch = cleanUrl.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/);
    if (preciseCoords3dMatch) {
      const lat = parseFloat(preciseCoords3dMatch[1]);
      const lng = parseFloat(preciseCoords3dMatch[2]);
      // FIXED: Convert Google Maps [lat, lng] to Mapbox [lng, lat]
      coordinates = [lng, lat]; // Mapbox uses [lng, lat] format
      console.log('✅ Found most precise 3d/4d coordinates - Google format [lat, lng]:', [lat, lng]);
      console.log('✅ Converted to Mapbox format [lng, lat]:', coordinates);
    }

    // Pattern 2: Direct coordinates in URL (@lat,lng) - SECOND PRIORITY
    if (!coordinates) {
      const coordsMatch = cleanUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (coordsMatch) {
        const lat = parseFloat(coordsMatch[1]);
        const lng = parseFloat(coordsMatch[2]);
        // FIXED: Convert Google Maps [lat, lng] to Mapbox [lng, lat]
        coordinates = [lng, lat]; // Mapbox uses [lng, lat] format
        console.log('✅ Found @ coordinates - Google format [lat, lng]:', [lat, lng]);
        console.log('✅ Converted to Mapbox format [lng, lat]:', coordinates);
      }
    }

    // Pattern 3: Search coordinates pattern
    if (!coordinates) {
      const searchCoordsMatch = cleanUrl.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (searchCoordsMatch) {
        const lat = parseFloat(searchCoordsMatch[1]);
        const lng = parseFloat(searchCoordsMatch[2]);
        // Validate coordinate ranges
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          // FIXED: Convert Google Maps [lat, lng] to Mapbox [lng, lat]
          coordinates = [lng, lat];
          console.log('✅ Found search coordinates - Google format [lat, lng]:', [lat, lng]);
          console.log('✅ Converted to Mapbox format [lng, lat]:', coordinates);
        }
      }
    }

    // Pattern 4: Place ID
    const placeIdMatch = cleanUrl.match(/place_id[=:]([a-zA-Z0-9_-]+)/);
    if (placeIdMatch) {
      placeId = placeIdMatch[1];
      console.log('Found place ID:', placeId);
    }

    // Pattern 5: Search query in URL
    const searchMatch = cleanUrl.match(/\/search\/([^\/\?&]+)/);
    if (searchMatch) {
      address = decodeURIComponent(searchMatch[1].replace(/\+/g, ' '));
      console.log('Found search query:', address);
    }

    // Pattern 6: Place name in URL
    const placeMatch = cleanUrl.match(/\/place\/([^\/\?&@]+)/);
    if (placeMatch) {
      placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
      console.log('Found place name:', placeName);
    }

    // Pattern 7: Directions URL (extract destination)
    const directionsMatch = cleanUrl.match(/\/dir\/[^\/]*\/([^\/\?&@]+)/);
    if (directionsMatch) {
      address = decodeURIComponent(directionsMatch[1].replace(/\+/g, ' '));
      console.log('Found destination in directions:', address);
    }

    // Pattern 8: Query parameter parsing
    if (!address && !placeName) {
      const queryMatch = cleanUrl.match(/[?&]q=([^&]+)/);
      if (queryMatch) {
        address = decodeURIComponent(queryMatch[1].replace(/\+/g, ' '));
        console.log('Found query parameter:', address);
      }
    }

    // If we have a place name but no address, use place name as address
    if (!address && placeName) {
      address = placeName;
    }

    // Parse address components if we have an address
    let street: string | undefined;
    let number: string | undefined;
    let neighborhood: string | undefined;
    let city: string | undefined;
    let state: string | undefined;

    if (address) {
      // Try to parse Brazilian address format
      const addressParts = address.split(',').map(part => part.trim());
      
      if (addressParts.length >= 1) {
        // First part usually contains street and number
        const streetPart = addressParts[0];
        const streetNumberMatch = streetPart.match(/^(.+?)\s+(\d+[a-zA-Z]*)$/);
        if (streetNumberMatch) {
          street = streetNumberMatch[1].trim();
          number = streetNumberMatch[2].trim();
        } else {
          street = streetPart;
        }
      }

      if (addressParts.length >= 2) {
        neighborhood = addressParts[1];
      }

      if (addressParts.length >= 3) {
        const cityStatePart = addressParts[addressParts.length - 1];
        const cityStateMatch = cityStatePart.match(/^(.+?)\s*-\s*([A-Z]{2})$/);
        if (cityStateMatch) {
          city = cityStateMatch[1].trim();
          state = cityStateMatch[2].trim();
        } else {
          city = cityStatePart;
        }
      }
      
      // If we couldn't parse individual components but have an address, 
      // try to extract what we can from the full address string
      if (!street && !city && address) {
        const fullAddressParts = address.split('-').map(p => p.trim());
        if (fullAddressParts.length >= 2) {
          street = fullAddressParts[0];
          city = fullAddressParts[fullAddressParts.length - 1];
        }
        
        // Try alternative parsing for different address formats
        const altMatch = address.match(/^([^,]+),?\s*([^,]*),?\s*(.+)$/);
        if (altMatch && !street) {
          street = altMatch[1].trim();
          neighborhood = altMatch[2].trim();
          city = altMatch[3].trim();
        }
      }
    }

    const result: ParsedGoogleMapsData = {
      coordinates, // Already in [lng, lat] format for Mapbox
      address,
      street,
      number,
      neighborhood,
      city,
      state,
      placeId,
      placeName
    };

    console.log('✅ Parsed Google Maps data (coordinates in Mapbox format [lng, lat]):', result);
    return result;

  } catch (error) {
    console.error('❌ Error parsing Google Maps link:', error);
    throw error;
  }
};

export const validateGoogleMapsLink = (url: string): boolean => {
  const patterns = [
    /google\.com\/maps/,
    /maps\.app\.goo\.gl/,
    /goo\.gl\/maps/,
    /maps\.google\./,
    /maps\.google\.com/,
    /www\.google\.com\/maps/,
    /google\.com\.br\/maps/
  ];
  
  return patterns.some(pattern => pattern.test(url));
};