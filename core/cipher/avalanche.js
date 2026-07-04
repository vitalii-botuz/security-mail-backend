const crypto = require("crypto");
const {
    generateRSA2048,
    encrypt
} = require("./TBRSA");

const { publicKey } = generateRSA2048();

function countDifferentBits(buf1, buf2) {

    let diff = 0;

    for (let i = 0; i < buf1.length; i++) {

        let xor = buf1[i] ^ buf2[i];

        while (xor) {
            diff += xor & 1;
            xor >>= 1;
        }
    }

    return diff;
}

function flatten(cipherBlocks) {
    return Buffer.concat(cipherBlocks);
}

function flipBit(str) {

    const buffer = Buffer.from(str);

    buffer[0] ^= 1;

    return buffer.toString();
}

const sizes = [64, 256, 1024, 4096];

console.log(
    "size,algorithm,changed_bits_percent"
);

for (const size of sizes) {

    const message = "A".repeat(size);

    const modified = flipBit(message);

    const timestamp = 123456;

    const userId = 1;

    const cipher1 = flatten(
        encrypt(
            message,
            publicKey,
            timestamp,
            userId
        )
    );

    const cipher2 = flatten(
        encrypt(
            modified,
            publicKey,
            timestamp,
            userId
        )
    );

    const changed = countDifferentBits(
        cipher1,
        cipher2
    );

    const totalBits = cipher1.length * 8;

    const percent =
        (changed / totalBits) * 100;

    console.log(
        `${size},CUSTOM,${percent.toFixed(2)}`
    );
}