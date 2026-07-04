const crypto = require("crypto");
const { performance } = require("perf_hooks");

function generateRSA2048() {
    return crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicExponent: 0x10001,
        publicKeyEncoding: { type: "pkcs1", format: "pem" },
        privateKeyEncoding: { type: "pkcs1", format: "pem" }
    });
}

function splitBlocks(buffer, size = 190) {
    const blocks = [];
    for (let i = 0; i < buffer.length; i += size) {
        blocks.push(buffer.slice(i, i + size));
    }
    return blocks;
}

function seededShuffle(arr, seed) {
    const a = [...arr];
    let s = seed;

    for (let i = a.length - 1; i > 0; i--) {
        s = (s * 9301 + 49297) % 233280;
        const j = s % (i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
}

function inverseShuffle(arr, seed) {
    const indices = arr.map((_, i) => i);
    const perm = seededShuffle(indices, seed);

    const restored = new Array(arr.length);
    perm.forEach((p, i) => restored[p] = arr[i]);

    return restored;
}

function xorWithSeed(block, seed) {
    const key = Buffer.alloc(block.length);
    let s = seed;

    for (let i = 0; i < block.length; i++) {
        s = (s * 9301 + 49297) % 233280;
        key[i] = s & 0xff;
    }

    const result = Buffer.alloc(block.length);

    for (let i = 0; i < block.length; i++) {
        result[i] = block[i] ^ key[i];
    }

    return result;
}

function customEncrypt(message, publicKey, timestamp, userId) {
    const buffer = Buffer.from(message, "utf8");
    let blocks = splitBlocks(buffer);

    blocks = blocks.map(b => xorWithSeed(b, timestamp));
    blocks = seededShuffle(blocks, timestamp);
    blocks = seededShuffle(blocks, timestamp + 1);

    const label = crypto
        .createHash("sha256")
        .update(`${timestamp}|${userId}`)
        .digest();

    return blocks.map(block =>
        crypto.publicEncrypt(
            {
                key: publicKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: "sha256",
                oaepLabel: label
            },
            block
        )
    );
}

function customDecrypt(cipherBlocks, privateKey, timestamp, userId) {
    const label = crypto
        .createHash("sha256")
        .update(`${timestamp}|${userId}`)
        .digest();

    let decrypted = cipherBlocks.map(block =>
        crypto.privateDecrypt(
            {
                key: privateKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: "sha256",
                oaepLabel: label
            },
            block
        )
    );

    decrypted = inverseShuffle(decrypted, timestamp + 1);
    decrypted = inverseShuffle(decrypted, timestamp);
    decrypted = decrypted.map(b => xorWithSeed(b, timestamp));

    return Buffer.concat(decrypted).toString("utf8");
}

function rsaEncrypt(message, publicKey) {
    const buffer = Buffer.from(message, "utf8");
    const blocks = splitBlocks(buffer);

    return blocks.map(block =>
        crypto.publicEncrypt(
            {
                key: publicKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: "sha256"
            },
            block
        )
    );
}

function rsaDecrypt(cipherBlocks, privateKey) {
    const decrypted = cipherBlocks.map(block =>
        crypto.privateDecrypt(
            {
                key: privateKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: "sha256"
            },
            block
        )
    );

    return Buffer.concat(decrypted).toString("utf8");
}

function generateMessage(size) {
    return crypto.randomBytes(size).toString("hex");
}

function calculateEntropy(buffer) {
    const freq = new Array(256).fill(0);

    for (const b of buffer) freq[b]++;

    let entropy = 0;

    for (const c of freq) {
        if (!c) continue;
        const p = c / buffer.length;
        entropy -= p * Math.log2(p);
    }

    return entropy;
}

function countBitDifferences(buf1, buf2) {
    let diff = 0;
    const len = Math.min(buf1.length, buf2.length);

    for (let i = 0; i < len; i++) {
        let x = buf1[i] ^ buf2[i];
        while (x) {
            diff += x & 1;
            x >>= 1;
        }
    }

    return diff;
}

function calculateDistributionScore(buffer) {
    const freq = new Array(256).fill(0);

    for (const b of buffer) freq[b]++;

    const expected = buffer.length / 256;

    let deviation = 0;

    for (let i = 0; i < 256; i++) {
        deviation += Math.abs(freq[i] - expected);
    }

    return deviation / buffer.length;
}

function runResearchTests(iterations = 5) {
    const { publicKey, privateKey } = generateRSA2048();

    const sizes = [64, 256, 1024, 4096];

    const results = {
        performance: [],
        entropy: [],
        distribution: [],
        avalanche: []
    };

    for (const size of sizes) {
        for (let i = 0; i < iterations; i++) {

            const message = generateMessage(size);
            const timestamp = Date.now();
            const userId = `u-${i}`;

            const r1 = performance.now();
            const rsaEnc = rsaEncrypt(message, publicKey);
            const r2 = performance.now();
            const rsaDec = rsaDecrypt(rsaEnc, privateKey);
            const r3 = performance.now();

            const rsaBuffer = Buffer.concat(rsaEnc);

            const c1 = performance.now();
            const customEnc = customEncrypt(message, publicKey, timestamp, userId);
            const c2 = performance.now();
            const customDec = customDecrypt(customEnc, privateKey, timestamp, userId);
            const c3 = performance.now();

            const customBuffer = Buffer.concat(customEnc);

            results.performance.push(
                { size, algorithm: "RSA", encrypt: r2 - r1, decrypt: r3 - r2, total: r3 - r1 },
                { size, algorithm: "CUSTOM", encrypt: c2 - c1, decrypt: c3 - c2, total: c3 - c1 }
            );

            results.entropy.push(
                { size, algorithm: "RSA", entropy: calculateEntropy(rsaBuffer) },
                { size, algorithm: "CUSTOM", entropy: calculateEntropy(customBuffer) }
            );

            results.distribution.push(
                { size, algorithm: "RSA", score: calculateDistributionScore(rsaBuffer) },
                { size, algorithm: "CUSTOM", score: calculateDistributionScore(customBuffer) }
            );

            const mod = "X" + message.slice(1);

            const rsaMod = Buffer.concat(rsaEncrypt(mod, publicKey));
            const customMod = Buffer.concat(customEncrypt(mod, publicKey, timestamp + 1, userId));

            const totalBits = rsaBuffer.length * 8;

            results.avalanche.push(
                {
                    size,
                    algorithm: "RSA",
                    avalanche: (countBitDifferences(rsaBuffer, rsaMod) / totalBits) * 100
                },
                {
                    size,
                    algorithm: "CUSTOM",
                    avalanche: (countBitDifferences(customBuffer, customMod) / totalBits) * 100
                }
            );
        }
    }

    console.log("\n=== PERFORMANCE ===");
    console.table(results.performance);

    console.log("\n=== ENTROPY ===");
    console.table(results.entropy);

    console.log("\n=== DISTRIBUTION SCORE (LOWER = BETTER) ===");
    console.table(results.distribution);

    console.log("\n=== AVALANCHE ===");
    console.table(results.avalanche);
}

runResearchTests(5);