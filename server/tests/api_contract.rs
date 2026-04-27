use axum::{
    body::{Body, to_bytes},
    http::{Request, StatusCode},
};
use mir_server::{app, models::LoginPayload};
use tower::ServiceExt;

#[tokio::test]
async fn health_returns_ok() {
    let response = app()
        .oneshot(
            Request::builder()
                .uri("/health")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn login_accepts_account_and_returns_token() {
    let payload = serde_json::to_vec(&LoginPayload {
        account: "hero".into(),
        password: "secret".into(),
        server_id: "ly-1".into(),
    })
    .unwrap();

    let response = app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/login")
                .header("content-type", "application/json")
                .body(Body::from(payload))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn enter_game_returns_world_snapshot() {
    let response = app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/enter-game")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"characterId":"warrior"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn enter_game_uses_selected_character_role_stats() {
    let response = app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/enter-game")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"characterId":"mage"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
    let body = to_bytes(response.into_body(), 1024 * 64).await.unwrap();
    let snapshot: serde_json::Value = serde_json::from_slice(&body).unwrap();
    assert_eq!(snapshot["playerName"], "焰灵·红莲");
    assert_eq!(snapshot["hp"], serde_json::json!([6820, 6820]));
    assert_eq!(snapshot["mp"], serde_json::json!([9680, 9680]));
    assert_eq!(snapshot["power"], 30120);
}

#[tokio::test]
async fn world_snapshot_exposes_structured_monsters_for_frontend_sync() {
    let response = app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/enter-game")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"characterId":"mage"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
    let body = to_bytes(response.into_body(), 1024 * 64).await.unwrap();
    let snapshot: serde_json::Value = serde_json::from_slice(&body).unwrap();
    let monsters = snapshot["worldMonsters"]
        .as_array()
        .expect("worldMonsters should be an array");
    assert!(
        monsters.len() >= 4,
        "snapshot should include multiple world monsters"
    );
    assert_eq!(monsters[0]["id"], "blood-warrior-1");
    assert_eq!(monsters[0]["kind"], "warrior");
    assert_eq!(monsters[0]["elite"], true);
    assert!(monsters[0]["x"].as_u64().unwrap() > 0);
    assert!(monsters[0]["hp"].as_u64().unwrap() <= monsters[0]["maxHp"].as_u64().unwrap());
}

#[tokio::test]
async fn enter_game_snapshot_includes_inventory_and_loot_preview() {
    let response = app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/enter-game")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"characterId":"warrior"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
    let body = to_bytes(response.into_body(), 1024 * 64).await.unwrap();
    let snapshot: serde_json::Value = serde_json::from_slice(&body).unwrap();
    let inventory = snapshot["inventoryItems"]
        .as_array()
        .expect("inventoryItems should be an array");
    assert!(
        inventory
            .iter()
            .any(|item| item["name"] == "强效太阳水" && item["source"] == "supply")
    );
    assert!(
        inventory
            .iter()
            .all(|item| item["rarity"].is_string() && item["icon"].is_string())
    );

    let drops = snapshot["groundDrops"]
        .as_array()
        .expect("groundDrops should be an array");
    assert!(drops.iter().any(|item| item["name"] == "裁决碎片"
        && item["rarity"] == "epic"
        && item["beam"] == true));
    assert!(
        drops
            .iter()
            .all(|item| item["x"].is_number() && item["y"].is_number())
    );

    let loot = snapshot["lootTable"]
        .as_array()
        .expect("lootTable should be an array");
    assert!(loot.iter().any(|item| item["name"] == "炼狱战斧"
        && item["rarity"] == "legendary"
        && item["beam"] == true));
}
