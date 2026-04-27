use axum::Json;
use serde_json::{Value, json};
use uuid::Uuid;

use crate::{
    models::{EnterGamePayload, LoginPayload, LoginResult},
    world,
};

pub async fn health() -> Json<Value> {
    Json(json!({ "ok": true, "service": "mir-rust-server" }))
}

pub async fn servers() -> Json<Vec<crate::models::ServerInfo>> {
    Json(world::servers())
}

pub async fn login(Json(payload): Json<LoginPayload>) -> Json<LoginResult> {
    let ok = !payload.account.trim().is_empty() && !payload.password.trim().is_empty();
    let result = if ok {
        LoginResult {
            ok: true,
            token: Some(format!("mir-dev-{}", Uuid::new_v4())),
            message: format!("欢迎 {} 进入 {}", payload.account, payload.server_id),
        }
    } else {
        LoginResult {
            ok: false,
            token: None,
            message: "请输入账号和密码".into(),
        }
    };

    Json(result)
}

pub async fn characters() -> Json<Vec<crate::models::CharacterClass>> {
    Json(world::characters())
}

pub async fn enter_game(
    Json(payload): Json<EnterGamePayload>,
) -> Json<crate::models::GameSnapshot> {
    Json(world::snapshot(&payload.character_id))
}
