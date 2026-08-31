import boto3
import os

def get_s3_client():
    return boto3.client(
        's3',
        endpoint_url=os.getenv('S3_ENDPOINT'),
        aws_access_key_id=os.getenv('S3_ACCESS_KEY_ID'),
        aws_secret_access_key=os.getenv('S3_SECRET_ACCESS_KEY'),
        region_name=os.getenv('S3_REGION')
    )

def upload_to_supabase(file_path: str, object_name: str):
    s3_client = get_s3_client()
    bucket = os.getenv('S3_BUCKET_NAME')
    s3_client.upload_file(file_path, bucket, object_name)