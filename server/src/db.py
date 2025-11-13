from pymongo import MongoClient

from config import settings

client = MongoClient(settings.MONGO_URI)
db = client[settings.MONGO_DB_NAME]


def get_collection(name: str):
    return db[name]
