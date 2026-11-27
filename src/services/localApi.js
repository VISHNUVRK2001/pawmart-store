import initialData from '../data/initialData.json';

const STORAGE_KEY = 'pawmart_db';

// Helper to safely load data from localStorage
const getDb = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return JSON.parse(raw);
        }
    } catch (e) {
        console.error('Failed to read pawmart_db from localStorage:', e);
    }
    // Initialize with seed data if absent or invalid
    saveDb(initialData);
    return JSON.parse(JSON.stringify(initialData));
};

// Helper to safely save data to localStorage
const saveDb = (db) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
        console.error('Failed to save pawmart_db to localStorage:', e);
    }
};

// Initialize localStorage with initialData if not already initialized
export const initStorage = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            saveDb(initialData);
            return;
        }
        const db = JSON.parse(raw);
        let updated = false;
        const requiredCollections = ['users', 'pets', 'orders', 'reviews'];
        for (const col of requiredCollections) {
            if (!Array.isArray(db[col])) {
                db[col] = initialData[col] || [];
                updated = true;
            }
        }

        // Guarantee essential seed users exist even if a previous stale pawmart_db exists
        if (Array.isArray(db.users)) {
            for (const seedUser of initialData.users) {
                const exists = db.users.some(
                    (u) =>
                        (u.email && u.email.toLowerCase() === seedUser.email.toLowerCase()) ||
                        (u.userName && u.userName.toLowerCase() === seedUser.userName.toLowerCase())
                );
                if (!exists) {
                    db.users.push(seedUser);
                    updated = true;
                }
            }
        }

        // Guarantee pets exist
        if (Array.isArray(db.pets) && db.pets.length === 0 && initialData.pets.length > 0) {
            db.pets = initialData.pets;
            updated = true;
        }

        if (updated) {
            saveDb(db);
        }
    } catch (err) {
        console.error('Error during initStorage:', err);
        saveDb(initialData);
    }
};

// Immediately invoke initialization
initStorage();

// Helper to parse URL paths and extract collection, ID, and query parameters
const parseUrl = (urlString = '') => {
    // Strip http://localhost:8080 or other protocol/host prefixes
    let clean = urlString.replace(/^https?:\/\/[^/]+/i, '');
    if (!clean.startsWith('/')) {
        clean = '/' + clean;
    }

    const [pathname, search] = clean.split('?');
    const segments = pathname.split('/').filter(Boolean);
    const collection = segments[0] || '';
    const id = segments[1] || null;

    const params = {};
    if (search) {
        const searchParams = new URLSearchParams(search);
        for (const [key, value] of searchParams.entries()) {
            params[key] = value;
        }
    }

    return { pathname, collection, id, params };
};

// Convert File/Blob to Base64 data URL
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        if (!file || !(file instanceof Blob)) {
            resolve(file);
            return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (err) => reject(err);
    });
};

/**
 * Local API client mimicking Axios interface
 */
export const localApi = {
    /**
     * GET request
     */
    get: async (url, config = {}) => {
        const { collection, id, params } = parseUrl(url);
        const db = getDb();

        // 1. Single Item Fetch by ID (e.g. /pets/1)
        if (id) {
            const list = db[collection] || [];
            const item = list.find((it) => String(it.id) === String(id));
            if (!item) {
                const error = new Error(`Item not found with id: ${id}`);
                error.response = { status: 404, data: { message: 'Item not found' } };
                throw error;
            }
            return {
                data: JSON.parse(JSON.stringify(item)),
                status: 200,
                statusText: 'OK'
            };
        }

        // 2. Collection Query
        let items = db[collection] || [];

        // Apply query filters
        const filterKeys = Object.keys(params).filter((k) => !k.startsWith('_'));
        if (filterKeys.length > 0) {
            items = items.filter((item) => {
                for (const key of filterKeys) {
                    const targetVal = params[key];
                    const itemVal = item[key];
                    if (itemVal === undefined || itemVal === null) return false;

                    if (typeof itemVal === 'string' && typeof targetVal === 'string') {
                        if (itemVal.toLowerCase() !== targetVal.toLowerCase()) return false;
                    } else if (String(itemVal) !== String(targetVal)) {
                        return false;
                    }
                }
                return true;
            });
        }

        // Handle _expand parameter for reviews
        if (collection === 'reviews' && params._expand === 'pet') {
            const pets = db.pets || [];
            items = items.map((review) => {
                const pet = pets.find((p) => String(p.id) === String(review.petId));
                return {
                    ...review,
                    pet: pet || null,
                    dog: pet || null
                };
            });
        }

        return {
            data: JSON.parse(JSON.stringify(items)),
            status: 200,
            statusText: 'OK'
        };
    },

    /**
     * POST request
     */
    post: async (url, data, config = {}) => {
        const { collection } = parseUrl(url);
        const db = getDb();

        // Handle custom endpoint: /upload
        if (collection === 'upload') {
            let imagePath = '';
            if (data instanceof FormData) {
                const file = data.get('image');
                if (file instanceof File || file instanceof Blob) {
                    try {
                        imagePath = await fileToBase64(file);
                    } catch (err) {
                        imagePath = `/data_images/${file.name || 'dogcover.jpg'}`;
                    }
                } else if (typeof file === 'string') {
                    imagePath = file;
                }
            } else if (data && data.image) {
                if (data.image instanceof File || data.image instanceof Blob) {
                    imagePath = await fileToBase64(data.image);
                } else {
                    imagePath = String(data.image);
                }
            } else if (typeof data === 'string') {
                imagePath = data;
            }

            return {
                data: { imagePath: imagePath || '/data_images/dogcover.jpg' },
                status: 200,
                statusText: 'OK'
            };
        }

        // Handle custom endpoint: /send-otp
        if (collection === 'send-otp') {
            const email = (data && data.email ? String(data.email).trim() : '').toLowerCase();
            const users = db.users || [];
            const user = users.find((u) => u.email && u.email.toLowerCase() === email);

            if (!user) {
                const error = new Error('User not found');
                error.response = { status: 404, data: { message: 'User not found' } };
                throw error;
            }

            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            try {
                localStorage.setItem(`pawmart_otp_${email}`, otp);
            } catch (e) {
                console.error(e);
            }
            console.log(`[PawMart localApi] OTP generated for ${email}: ${otp}`);

            return {
                data: {
                    message: `OTP sent successfully. (Demo OTP: ${otp})`,
                    otp
                },
                status: 200,
                statusText: 'OK'
            };
        }

        // Handle custom endpoint: /verify-otp
        if (collection === 'verify-otp') {
            const email = (data && data.email ? String(data.email).trim() : '').toLowerCase();
            const otp = data && data.otp ? String(data.otp).trim() : '';
            const storedOtp = localStorage.getItem(`pawmart_otp_${email}`);

            // Accept generated OTP or universal fallback '123456' for convenience
            if ((storedOtp && otp === storedOtp) || otp === '123456') {
                localStorage.removeItem(`pawmart_otp_${email}`);
                return {
                    data: { message: 'OTP Verified Successfully' },
                    status: 200,
                    statusText: 'OK'
                };
            }

            const error = new Error('Invalid OTP');
            error.response = { status: 400, data: { message: 'Invalid OTP' } };
            throw error;
        }

        // Standard Collection Creation
        if (!db[collection]) {
            db[collection] = [];
        }

        const newItem = { ...(data || {}) };

        // Auto-generate ID if missing
        if (!newItem.id) {
            if (collection === 'pets' || collection === 'orders') {
                const maxId = db[collection].reduce((max, it) => Math.max(max, Number(it.id) || 0), 0);
                newItem.id = maxId + 1;
            } else if (collection === 'users') {
                newItem.id = 'usr_' + Date.now().toString(36);
            } else {
                newItem.id = String(Date.now());
            }
        }

        db[collection].push(newItem);
        saveDb(db);

        return {
            data: JSON.parse(JSON.stringify(newItem)),
            status: 201,
            statusText: 'Created'
        };
    },

    /**
     * PUT request (full update)
     */
    put: async (url, data, config = {}) => {
        const { collection, id } = parseUrl(url);
        const db = getDb();
        const list = db[collection] || [];
        const index = list.findIndex((it) => String(it.id) === String(id));

        if (index === -1) {
            const error = new Error(`Item not found for update with id: ${id}`);
            error.response = { status: 404, data: { message: 'Item not found' } };
            throw error;
        }

        const updatedItem = { ...data, id: list[index].id };
        list[index] = updatedItem;
        db[collection] = list;
        saveDb(db);

        return {
            data: JSON.parse(JSON.stringify(updatedItem)),
            status: 200,
            statusText: 'OK'
        };
    },

    /**
     * PATCH request (partial update)
     */
    patch: async (url, data, config = {}) => {
        const { collection, id } = parseUrl(url);
        const db = getDb();
        const list = db[collection] || [];
        const index = list.findIndex((it) => String(it.id) === String(id));

        if (index === -1) {
            const error = new Error(`Item not found for patch with id: ${id}`);
            error.response = { status: 404, data: { message: 'Item not found' } };
            throw error;
        }

        const updatedItem = { ...list[index], ...(data || {}) };
        list[index] = updatedItem;
        db[collection] = list;
        saveDb(db);

        return {
            data: JSON.parse(JSON.stringify(updatedItem)),
            status: 200,
            statusText: 'OK'
        };
    },

    /**
     * DELETE request
     */
    delete: async (url, config = {}) => {
        const { collection, id } = parseUrl(url);
        const db = getDb();
        const list = db[collection] || [];

        const filtered = list.filter((it) => String(it.id) !== String(id));
        db[collection] = filtered;
        saveDb(db);

        return {
            data: { success: true },
            status: 200,
            statusText: 'OK'
        };
    },

    /**
     * fetch adapter for fetch() compatibility
     */
    fetch: async (url, options = {}) => {
        const method = (options.method || 'GET').toUpperCase();
        let payload = options.body;
        if (typeof payload === 'string') {
            try {
                payload = JSON.parse(payload);
            } catch (e) {
                // leave as string
            }
        }

        let res;
        if (method === 'POST') {
            res = await localApi.post(url, payload);
        } else if (method === 'PUT') {
            res = await localApi.put(url, payload);
        } else if (method === 'PATCH') {
            res = await localApi.patch(url, payload);
        } else if (method === 'DELETE') {
            res = await localApi.delete(url);
        } else {
            res = await localApi.get(url);
        }

        return {
            ok: true,
            status: res.status,
            statusText: res.statusText,
            json: async () => res.data,
            data: res.data
        };
    }
};

export default localApi;
