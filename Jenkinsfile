pipeline {
    agent any

    triggers {
        pollSCM('H/2 * * * *')
    }

    stages {
        stage('Checkout Express Code') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/Pratima-Git3112/Jenkins-Express-Frontend'
            }
        }

        stage('Verify AWS Access') {
            steps {
                powershell '''
                    aws sts get-caller-identity --profile terraform-lab --region ap-south-1
                    if ($LASTEXITCODE -ne 0) {
                        throw "AWS authentication failed"
                    }
                '''
            }
        }

        stage('Deploy Express to EC2') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"
                    $instanceId = "i-019c2708276e2ca5c"

                    $commands = @(
                        "set -e",
                        "cd /opt/express-app",
                        "git pull --ff-only origin main",
                        "npm install --omit=dev",
                        "systemctl restart express-app",
                        "sleep 3",
                        "curl -fsS http://localhost:3000/health",
                        "curl -fsS http://localhost:3000/api/backend-status"
                    )

                    $payload = @{
                        InstanceIds = @($instanceId)
                        DocumentName = "AWS-RunShellScript"
                        Parameters = @{ commands = $commands }
                    }

                    $payload | ConvertTo-Json -Depth 6 |
                        Set-Content -Path "ssm-command.json" -Encoding ascii

                    $response = aws ssm send-command `
                        --cli-input-json file://ssm-command.json `
                        --profile terraform-lab `
                        --region ap-south-1 `
                        --output json

                    if ($LASTEXITCODE -ne 0) {
                        throw "Failed to send deployment command"
                    }

                    $commandId = ($response | ConvertFrom-Json).Command.CommandId
                    Write-Host "SSM Command ID: $commandId"

                    $result = $null

                    for ($i = 0; $i -lt 30; $i++) {
                        Start-Sleep -Seconds 5

                        $output = aws ssm get-command-invocation `
                            --command-id $commandId `
                            --instance-id $instanceId `
                            --profile terraform-lab `
                            --region ap-south-1 `
                            --output json 2>$null

                        if ($LASTEXITCODE -eq 0) {
                            $result = $output | ConvertFrom-Json

                            if ($result.Status -in @(
                                "Success", "Failed",
                                "Cancelled", "TimedOut"
                            )) {
                                break
                            }
                        }
                    }

                    if ($null -eq $result -or $result.Status -ne "Success") {
                        if ($null -ne $result) {
                            Write-Host $result.StandardOutputContent
                            Write-Host $result.StandardErrorContent
                        }
                        throw "Express deployment failed or timed out"
                    }

                    Write-Host "Express deployment successful!"
                    Write-Host $result.StandardOutputContent
                '''
            }
        }
    }
}
