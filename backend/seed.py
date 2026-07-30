import logging
from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app import models, security

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")

def seed_db():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    try:
        # Check initial admin account
        admin_user = db.query(models.User).filter(models.User.username == "Admin").first()
        if not admin_user:
            logger.info("Seeding default admin account: Admin (admin@test.com)")
            admin = models.User(
                username="Admin",
                email="admin@test.com",
                hashed_password=security.get_password_hash("AdminPass123!"),
                role="Admin",
                is_active=True
            )
            db.add(admin)

        db.commit()
        logger.info("Database seeding completed successfully.")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
