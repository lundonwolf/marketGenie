
import { ListingData, UserSettings, Condition } from '../types';

export const mapConditionToEbay = (condition: Condition): string => {
    // Mappings based on eBay Inventory API v1 enum values
    switch(condition) {
        case Condition.NEW: return 'NEW';
        case Condition.LIKE_NEW: return 'LIKE_NEW';
        case Condition.VERY_GOOD: return 'USED_EXCELLENT';
        case Condition.GOOD: return 'USED_GOOD';
        case Condition.FAIR: return 'USED_FAIR';
        case Condition.FOR_PARTS: return 'FOR_PARTS_OR_NOT_WORKING';
        default: return 'USED_GOOD';
    }
}

export interface EbayResponse {
    success: boolean;
    sku?: string;
    message?: string;
    payload?: any;
}

export const postToEbay = async (listing: ListingData, settings: UserSettings): Promise<EbayResponse> => {
    // 1. Validation
    if (!settings.ebayUserToken) {
        throw new Error("eBay User Token is missing. Please configure it in Settings.");
    }

    // 2. Determine Proxy URL (To bypass CORS)
    // We use the relative paths defined in vite.config.ts (dev) and server.js (prod)
    const baseUrl = settings.isSandbox 
        ? "/api/ebay/sandbox" 
        : "/api/ebay/production";

    // 3. SKU Generation (Simple unique ID)
    const sku = `SKU-${Date.now()}`;

    // 4. Construct Payload (Inventory API v1: createOrReplaceInventoryItem)
    const payload = {
        product: {
            title: listing.title,
            description: listing.description,
            aspects: Object.entries(listing.attributes).reduce((acc, [k, v]) => ({
                ...acc, [k]: [v]
            }), {} as Record<string, string[]>),
            brand: listing.attributes['Brand'] || 'Unbranded',
            mpn: listing.attributes['MPN'] || 'Does Not Apply',
            imageUrls: [
                "https://ir.ebaystatic.com/cr/v/c1/s_1x2.jpg" // Valid Placeholder URL required for successful API call
            ]
        },
        condition: mapConditionToEbay(listing.condition),
        availability: {
            shipToLocationAvailability: {
                quantity: 1
            }
        }
    };

    console.log(`🚀 [eBay via Proxy] Posting to ${baseUrl}/sell/inventory/v1/inventory_item/${sku}`);
    
    try {
        const response = await fetch(`${baseUrl}/sell/inventory/v1/inventory_item/${sku}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${settings.ebayUserToken}`,
                'Content-Type': 'application/json',
                'Content-Language': 'en-US'
            },
            body: JSON.stringify(payload)
        });

        if (response.status === 204 || response.status === 200) {
            return {
                success: true,
                sku: sku,
                message: "Inventory Item Created Successfully on eBay",
                payload: payload
            };
        } else {
            // Try to parse error body
            const errorBody = await response.json();
            console.error("eBay API Error:", errorBody);
            
            let errorMsg = "Unknown eBay Error";
            if (errorBody.errors && errorBody.errors.length > 0) {
                errorMsg = errorBody.errors[0].message + (errorBody.errors[0].longMessage ? ` (${errorBody.errors[0].longMessage})` : "");
            }
            
            throw new Error(`eBay API Failed: ${errorMsg}`);
        }

    } catch (error) {
        // Check for CORS error (should be rare now with proxy)
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
            throw new Error("Connection Failed: Could not reach the local proxy. Ensure your server (npm run dev or node server.js) is running.");
        }
        throw error;
    }
}