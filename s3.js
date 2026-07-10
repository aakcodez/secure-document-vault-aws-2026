const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
region: "ap-south-2",
credentials: {

    
}
});

const bucketName = "secure-document-vault-aws-2026";

module.exports = {
s3,
bucketName
};
