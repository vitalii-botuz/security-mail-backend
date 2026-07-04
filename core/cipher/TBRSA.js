const crypto = require("crypto");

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
    for (let i = 0; i < block.length; i++) result[i] = block[i] ^ key[i];
    return result;
}

function encrypt(message, publicKey, timestamp, userId) {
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
            { key: publicKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256", oaepLabel: label },
            block
        )
    );
}

function decrypt(cipherBlocks, privateKey, timestamp, userId) {
    const label = crypto.createHash("sha256").update(`${timestamp}|${userId}`).digest();

    let decrypted = cipherBlocks.map(block =>
        crypto.privateDecrypt(
            { key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256", oaepLabel: label },
            block
        )
    );

    decrypted = inverseShuffle(decrypted, timestamp + 1);
    decrypted = inverseShuffle(decrypted, timestamp);

    decrypted = decrypted.map(b => xorWithSeed(b, timestamp));

    return Buffer.concat(decrypted).toString("utf8");
}

const { performance } = require("perf_hooks");

function generateMessage(size) {
    return crypto.randomBytes(size).toString("hex");
}

function runTest(iterations = 10) {
    const { publicKey, privateKey } = generateRSA2048();

    const results = [];

    const sizes = [10, 100, 1000, 10000, 50000, 100000]; // байти

    for (let size of sizes) {
        for (let i = 0; i < iterations; i++) {

            const message = generateMessage(size);
            const timestamp = Date.now();
            const userId = i + 1;

            const t1 = performance.now();
            const encrypted = encrypt(message, publicKey, timestamp, userId);
            const t2 = performance.now();

            const decrypted = decrypt(encrypted, privateKey, timestamp, userId);
            const t3 = performance.now();

            const success = message === decrypted;

            results.push({
                size,
                encryptTime: (t2 - t1).toFixed(3),
                decryptTime: (t3 - t2).toFixed(3),
                totalTime: (t3 - t1).toFixed(3),
                success
            });
        }
    }

    return results;
}

const results = runTest(5);

console.log("size,encryptTime,decryptTime,totalTime,success");
results.forEach(r => {
    console.log(`${r.size},${r.encryptTime},${r.decryptTime},${r.totalTime},${r.success}`);
});

// const { publicKey, privateKey } = generateRSA2048();
// const TIME = Math.floor(Date.now() / 1000);
// const USER_ID = "user-7";
//
// const message = "CONFIDENTIAL INFORMATION: TOP SECRET";
//
// const encrypted = encrypt(message, publicKey, TIME, USER_ID);
// const decrypted = decrypt(encrypted, privateKey, TIME, USER_ID);
//
// console.log("Encrypted blocks:", encrypted.length);
// console.log("Decrypted message:", decrypted);
//
// module.exports = {
//     generateRSA2048,
//     encrypt,
//     decrypt,
// }
