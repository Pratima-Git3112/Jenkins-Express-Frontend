pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Validate Application') {
            steps {
                sh 'node --check app.js'
            }
        }

        stage('Deploy Express Frontend') {
            steps {
                sh '''
                    sudo mkdir -p /opt/express-app
                    sudo cp app.js package.json package-lock.json /opt/express-app/
                    cd /opt/express-app
                    sudo npm install --omit=dev
                    sudo systemctl restart express-app
                '''
            }
        }
    }
}
