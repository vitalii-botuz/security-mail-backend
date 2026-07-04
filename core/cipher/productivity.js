const { performance } = require("perf_hooks");
const crypto = require("crypto");
const {
    generateRSA2048,
    encrypt,
    decrypt
} = require("./TBRSA");

function rsaEncrypt(message, publicKey) {
    return crypto.publicEncrypt(publicKey, Buffer.from(message));
}

function rsaDecrypt(cipher, privateKey) {
    return crypto.privateDecrypt(privateKey, cipher).toString();
}

const { publicKey, privateKey } = generateRSA2048();

const sizes = [
    10, 20, 50, 100,
    200, 500, 1000,
    2000, 5000
];

console.log("size,algo,encrypt_ms,decrypt_ms,total_ms");

for (const size of sizes) {

    const message = "A".repeat(size);

    // RSA
    let start = performance.now();
    const rsaCipher = rsaEncrypt(message, publicKey);
    let mid = performance.now();
    rsaDecrypt(rsaCipher, privateKey);
    let end = performance.now();

    console.log(
        `${size},RSA,${(mid-start).toFixed(2)},${(end-mid).toFixed(2)},${(end-start).toFixed(2)}`
    );

    // CUSTOM
    const timestamp = Date.now();
    const userId = 1;

    start = performance.now();
    const customCipher = encrypt(
        message,
        publicKey,
        timestamp,
        userId
    );

    mid = performance.now();

    decrypt(
        customCipher,
        privateKey,
        timestamp,
        userId
    );

    end = performance.now();

    console.log(
        `${size},CUSTOM,${(mid-start).toFixed(2)},${(end-mid).toFixed(2)},${(end-start).toFixed(2)}`
    );
}