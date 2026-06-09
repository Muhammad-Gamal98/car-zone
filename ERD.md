# Car Zone - Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string userName
        string phone
        string email UK
        string hashPassword
        enum role "user | admin"
        string address
        string refreshToken
        Date passwordChangedAt
        string passwordResetToken
        Date passwordResetExpires
        Date createdAt
        Date updatedAt
    }

    BRAND {
        ObjectId _id PK
        string name UK
        string logo
        string country
        string description
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    BODY_TYPE {
        ObjectId _id PK
        string name UK
        string description
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    FUEL_TYPE {
        ObjectId _id PK
        string name UK
        string description
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    TRANSMISSION {
        ObjectId _id PK
        string name UK
        string description
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    CAR {
        ObjectId _id PK
        ObjectId brand FK
        string model
        number year
        number price
        ObjectId bodyType FK
        ObjectId fuelType FK
        ObjectId transmission FK
        string mileage
        string engine
        number seating
        string image
        string[] images
        string[] features
        string description
        boolean isFeatured
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    USED_CAR {
        ObjectId _id PK
        string brand
        string model
        number year
        number price
        number mileage
        string bodyType
        string fuelType
        string transmission
        string mpg
        string engine
        number seating
        string image
        string[] images
        enum condition "Excellent | Good | Fair"
        string[] features
        string description
        number previousOwners
        enum serviceHistory "Full | Partial | Unknown"
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    SPARE_PART {
        ObjectId _id PK
        string name
        enum category "Brakes | Engine | Ignition | ..."
        string brand
        number price
        string image
        string[] images
        string description
        string[] compatibility
        boolean inStock
        string partNumber UK
        string warranty
        enum condition "New | Refurbished | Used"
        boolean isEnabled
        Date createdAt
        Date updatedAt
    }

    RESERVATION {
        ObjectId _id PK
        ObjectId userId FK
        enum type "car | used-car | spare-part"
        string typeRef "Car | UsedCar | SparePart"
        ObjectId typeId FK "dynamic ref"
        enum status "pending | confirmed | cancelled | completed | rejected"
        string note
        Date createdAt
        Date updatedAt
    }

    MAINTENANCE {
        ObjectId _id PK
        ObjectId userId FK
        enum type "car | used-car"
        string typeRef "Car | UsedCar"
        ObjectId typeId FK "dynamic ref"
        ObjectId reservationId FK
        enum status "pending | in-progress | completed | rejected"
        string note
        string adminNote
        Date createdAt
        Date updatedAt
    }

    %% Relationships

    CAR ||--o{ BRAND : "belongs to"
    CAR ||--o{ BODY_TYPE : "has"
    CAR ||--o{ FUEL_TYPE : "uses"
    CAR ||--o{ TRANSMISSION : "has"

    USER ||--o{ RESERVATION : "makes"
    RESERVATION }o--|| CAR : "reserves (type=car)"
    RESERVATION }o--|| USED_CAR : "reserves (type=used-car)"
    RESERVATION }o--|| SPARE_PART : "reserves (type=spare-part)"

    USER ||--o{ MAINTENANCE : "requests"
    MAINTENANCE }o--|| RESERVATION : "linked to"
    MAINTENANCE }o--|| CAR : "for (type=car)"
    MAINTENANCE }o--|| USED_CAR : "for (type=used-car)"
```

## Relationships Summary

| From | To | Type | Description |
|------|-----|------|-------------|
| Car | Brand | Many-to-One | Each car belongs to one brand |
| Car | BodyType | Many-to-One | Each car has one body type |
| Car | FuelType | Many-to-One | Each car uses one fuel type |
| Car | Transmission | Many-to-One | Each car has one transmission |
| Reservation | User | Many-to-One | Each reservation is made by one user |
| Reservation | Car/UsedCar/SparePart | Many-to-One (polymorphic) | Dynamic ref via `typeRef` field |
| Maintenance | User | Many-to-One | Each maintenance request belongs to one user |
| Maintenance | Reservation | Many-to-One | Each maintenance is linked to a reservation |
| Maintenance | Car/UsedCar | Many-to-One (polymorphic) | Dynamic ref via `typeRef` field |

## Notes

- **Polymorphic References**: `Reservation` and `Maintenance` use Mongoose's `refPath` for dynamic references — the `typeRef` field determines which collection `typeId` points to.
- **UsedCar** stores brand/bodyType/fuelType/transmission as plain strings (not ObjectId references), unlike `Car` which uses foreign keys.
- All schemas use `timestamps: true` which auto-generates `createdAt` and `updatedAt`.
- **Enums**: UserRole (user/admin), ReservationType, ReservationStatus, MaintenanceType, MaintenanceStatus, CarCondition, ServiceHistory, PartCondition, PartCategory.
