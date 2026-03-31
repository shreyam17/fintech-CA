import os

from services.excel_service import create_sample_excel

BASE_DIR = os.path.normpath(os.path.join(os.path.dirname(__file__), "../../data"))


def generate_sample_files() -> None:
    os.makedirs(BASE_DIR, exist_ok=True)
    create_sample_excel(os.path.join(BASE_DIR, "client_1.xlsx"), "Aarav Traders")
    create_sample_excel(os.path.join(BASE_DIR, "client_2.xlsx"), "Meera Enterprises")


if __name__ == "__main__":
    generate_sample_files()
