// ============================================================================
// JENKINS DECLARATIVE PIPELINE — AUTO BUILD & DEPLOY QRCODEQU KE VPS
// ============================================================================
pipeline {
    agent any

    environment {
        APP_PORT            = '3090' // Bind ke 127.0.0.1:3090 agar tidak bentrok dengan port app lain
        POSTGRES_USER       = 'qrcodequ'
        POSTGRES_DB         = 'qrcodequ'
        POSTGRES_PASSWORD   = credentials('qrcodequ-db-password')
        AUTH_SECRET         = credentials('qrcodequ-auth-secret')
        NEXT_PUBLIC_APP_URL = 'https://qrcodequ.devrizqi.my.id'
        COOKIE_SECURE       = 'true'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Deploy Docker Compose') {
            steps {
                sh """
                    docker compose build --pull
                    docker compose up -d --remove-orphans
                """
            }
        }

        stage('Health Check') {
            steps {
                sh """
                    docker compose ps
                """
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f || true'
        }
        success {
            echo "Deploy QrCodeQu berhasil! App berjalan di 127.0.0.1:${APP_PORT}."
        }
        failure {
            echo "Deploy gagal. Periksa log Jenkins untuk detail error."
        }
    }
}
