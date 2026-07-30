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
        # Check initial users
        admin_user = db.query(models.User).filter(models.User.username == "Prabin").first()
        if not admin_user:
            logger.info("Seeding default admin user: Prabin")
            prabin = models.User(
                username="Prabin",
                email="prabin@opsphere.local",
                hashed_password=security.get_password_hash("AdminPass123!"),
                role="Admin",
                is_active=True
            )
            db.add(prabin)

        tech_user = db.query(models.User).filter(models.User.username == "Gilbert").first()
        if not tech_user:
            logger.info("Seeding default technician user: Gilbert")
            gilbert = models.User(
                username="Gilbert",
                email="gilbert@opsphere.local",
                hashed_password=security.get_password_hash("TechPass123!"),
                role="Technician",
                is_active=True
            )
            db.add(gilbert)

        viewer_user = db.query(models.User).filter(models.User.username == "Ibrahim").first()
        if not viewer_user:
            logger.info("Seeding default viewer user: Ibrahim")
            ibrahim = models.User(
                username="Ibrahim",
                email="ibrahim@opsphere.local",
                hashed_password=security.get_password_hash("ViewerPass123!"),
                role="Viewer",
                is_active=True
            )
            db.add(ibrahim)

        db.commit()
        logger.info("Database seeding completed successfully.")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
