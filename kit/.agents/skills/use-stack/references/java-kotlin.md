# Pack: Java and Kotlin servers: Spring Boot, Quarkus, Ktor

## Which one
| Need | Take |
|---|---|
| Business system, long life, large market | Spring Boot |
| Very fast start, little memory, containers | Quarkus or Micronaut |
| Small Kotlin service with coroutines | Ktor |

**Truth:** docs.spring.io, start.spring.io, quarkus.io, ktor.io
**Start:** start.spring.io with web, data-jpa, validation, flyway, actuator, security and the database driver. Set the Java version there on purpose, a version with long support. The computer, the build file and the host must all have it.

```
com.example.shop/
  order/     OrderController, OrderService, OrderRepository, Order, dto
  customer/
  common/    errors, security, config
```
Packages by feature, not one folder of all controllers.

## Rules that prevent the usual bugs
- Starter and package names changed with major versions (for example `javax` to `jakarta`, and starters split into smaller ones). Copy names from start.spring.io or the migration guide, not from old posts.
- Do not write version numbers for libraries that the parent already manages.
- Constructor injection, final fields. No field injection.
- Controllers take and return records made for that purpose, never entities. Otherwise fields leak, lists load endlessly, and users can set forbidden fields.
- `@Valid` on the request body, and on nested objects too. One `@RestControllerAdvice` gives one error form.
- `@Transactional` works only on calls from outside the class through the proxy, and by default does not roll back for checked exceptions.
- No slow outside call inside a transaction. It holds a connection.
- One query per row: use a fetch join, an entity graph or a projection. Turn off open-in-view and load what the page needs.
- Tables change through Flyway or Liquibase. `ddl-auto` is `validate` in production.
- `equals` and `hashCode` of entities must not use all fields or lazy collections.
- `@Version` for data that two people may edit. Unique constraint in the database, not only a check in code.
- `@Scheduled` runs in every copy of the app. With several copies you need a lock.
- Virtual threads help with waiting, but the connection pool stays the limit.
- Lombok only if the project already has it.

## Kotlin
Nullable types instead of `!!`. Data classes for transfer, not for JPA entities. JPA needs the `plugin.jpa` and `plugin.spring` compiler plugins. Never `GlobalScope`: bind coroutines to a scope. Do not swallow `CancellationException`.

## Security
Spring Security: permit exactly the public addresses, refuse the rest, and test both as stranger, user and other user. CSRF protection stays on for cookies. Actuator: only health to the outside. Method rules for "may this user see this order", not only roles.

## Checks
`./mvnw verify` or `./gradlew check`. Unit tests for rules without Spring, slice tests for web and data, whole tests with Testcontainers and the **same** database as live. H2 is not the live database.
On Windows use `mvnw.cmd` or `gradlew.bat`. "release version not supported" means the installed Java is older than the build file wants.

## Live
Layered container image, normal user, memory limit set so that heap plus other memory fits, graceful shutdown, health groups for ready and alive.
