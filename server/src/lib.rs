pub mod handlers;
pub mod models;
pub mod world;

use axum::{
    Router,
    routing::{get, post},
};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

pub fn app() -> Router {
    Router::new()
        .route("/health", get(handlers::health))
        .route("/api/servers", get(handlers::servers))
        .route("/api/login", post(handlers::login))
        .route("/api/characters", get(handlers::characters))
        .route("/api/enter-game", post(handlers::enter_game))
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http())
}
