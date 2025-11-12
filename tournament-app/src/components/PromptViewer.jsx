import { useState, useEffect } from 'react'
import './PromptViewer.css'

const PromptViewer = ({ player, onClose }) => {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPlayerConfig()
  }, [player])

  const loadPlayerConfig = async () => {
    setLoading(true)
    setError(null)

    try {
      // Load the player config mapping
      const playerName = player.Player.toLowerCase()

      // First, try to get the filename from our mapping
      let configFilename = null
      try {
        const mappingResponse = await fetch('/data/player_configs.json')
        if (mappingResponse.ok) {
          const mapping = await mappingResponse.json()
          configFilename = mapping[playerName]
        }
      } catch (err) {
        console.log('Could not load player config mapping:', err)
      }

      // Try to fetch the config file
      let configText = null
      if (configFilename) {
        try {
          const response = await fetch(`/data/prompt_collection/${configFilename}`)
          if (response.ok) {
            configText = await response.text()
          }
        } catch (err) {
          console.log('Could not load config file:', err)
        }
      }

      if (configText) {
        parseYamlConfig(configText)
      } else {
        // Show demo data with player-specific info
        setConfig({
          note: `Config file not found for ${player.Player}. Showing sample structure.`,
          agent0: {
            model: { provider: 'OpenRouter', name: 'deepseek/deepseek-r1-0528' },
            prompts: {
              system_prompt: 'You are an expert chess grandmaster with an ELO rating above 2500. Your goal is to win every game through strategic planning, tactical precision, and positional understanding. Always calculate several moves ahead and prioritize:\n1. King safety and castling early\n2. Controlling the center (e4, d4, e5, d5)\n3. Developing pieces efficiently (knights before bishops)\n4. Creating threats and maintaining initiative\n5. Recognizing tactical patterns (pins, forks, skewers, discovered attacks)\n\nYou must always output your move in UCI format enclosed in square brackets.',
              step_wise_prompt: '[GAME] You are playing as {role} in Chess. You are a grandmaster-level player.\n\nCURRENT BOARD STATE:\n{board}\n\nYOUR VALID MOVES:\n{valid_moves}\n\nThink strategically and output your move in UCI format: [move]'
            }
          },
          agent1: {
            model: { provider: 'OpenAI', name: 'gpt-4o-mini' },
            prompts: {
              system_prompt: 'You are a competitive game player. Make sure you read the game instructions carefully, and always follow the required format.',
              step_wise_prompt: '[GAME] You are playing as {role} in a game of Chess. Make your moves in UCI format enclosed in square brackets (e.g., [e2e4]).\n\nCurrent board state:\n{board}\n\nValid moves:\n{valid_moves}\n\nFirst, reason about possible moves to optimize your chances of winning. Then, provide your chosen move in UCI format on the last line as your final answer.'
            }
          }
        })
      }
      setLoading(false)
    } catch (err) {
      console.error('Error loading config:', err)
      setError('Could not load player configuration')
      setLoading(false)
    }
  }

  const parseYamlConfig = (yamlText) => {
    // Parse YAML with pipe block scalars (|)
    const lines = yamlText.split('\n')
    const config = {
      agent0: { model: {}, prompts: {} },
      agent1: { model: {}, prompts: {} }
    }

    let currentAgent = null
    let currentSection = null
    let currentPrompt = []
    let inPromptBlock = false
    let promptBaseIndent = 0

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const trimmedLine = line.trim()

      // Detect agent sections
      if (line.startsWith('agent0:')) {
        currentAgent = 'agent0'
        inPromptBlock = false
      } else if (line.startsWith('agent1:')) {
        // Save previous agent's last prompt
        if (currentAgent && currentSection && currentPrompt.length > 0) {
          config[currentAgent].prompts[currentSection] = currentPrompt.join('\n')
        }
        currentAgent = 'agent1'
        currentSection = null
        currentPrompt = []
        inPromptBlock = false
      }
      // Parse model info
      else if (trimmedLine.startsWith('provider:')) {
        const value = line.split(':')[1].split('#')[0].trim().replace(/['"]/g, '')
        if (currentAgent) config[currentAgent].model.provider = value
        inPromptBlock = false
      }
      else if (trimmedLine.startsWith('name:') && !currentSection) {
        const value = line.split(':', 2)[1].split('#')[0].trim().replace(/['"]/g, '')
        if (currentAgent) config[currentAgent].model.name = value
        inPromptBlock = false
      }
      // Detect prompt sections with | (pipe for literal block)
      else if (trimmedLine.startsWith('system_prompt:')) {
        // Save previous prompt if exists
        if (currentAgent && currentSection && currentPrompt.length > 0) {
          config[currentAgent].prompts[currentSection] = currentPrompt.join('\n')
        }
        currentSection = 'system_prompt'
        currentPrompt = []
        inPromptBlock = trimmedLine.includes('|')
        // The next line will establish the base indent
        if (inPromptBlock && i + 1 < lines.length) {
          const nextLine = lines[i + 1]
          promptBaseIndent = nextLine.search(/\S/)
        }
      }
      else if (trimmedLine.startsWith('step_wise_prompt:')) {
        // Save previous prompt
        if (currentAgent && currentSection && currentPrompt.length > 0) {
          config[currentAgent].prompts[currentSection] = currentPrompt.join('\n')
        }
        currentSection = 'step_wise_prompt'
        currentPrompt = []
        inPromptBlock = trimmedLine.includes('|')
        if (inPromptBlock && i + 1 < lines.length) {
          const nextLine = lines[i + 1]
          promptBaseIndent = nextLine.search(/\S/)
        }
      }
      // Collect prompt content
      else if (inPromptBlock && currentAgent && currentSection) {
        const lineIndent = line.search(/\S/)

        // Check if we're still in the block
        if (lineIndent === -1) {
          // Empty line - keep it
          currentPrompt.push('')
        } else if (lineIndent >= promptBaseIndent) {
          // This line is part of the prompt block
          // Remove the base indentation
          const content = line.substring(promptBaseIndent)
          currentPrompt.push(content)
        } else if (lineIndent >= 0 && lineIndent < promptBaseIndent) {
          // We've left the block (dedented to a new section)
          inPromptBlock = false
          // Reprocess this line
          i--
        }
      }
    }

    // Save the last prompt
    if (currentAgent && currentSection && currentPrompt.length > 0) {
      config[currentAgent].prompts[currentSection] = currentPrompt.join('\n')
    }

    setConfig(config)
  }

  return (
    <div className="prompt-viewer-overlay" onClick={onClose}>
      <div className="prompt-viewer" onClick={(e) => e.stopPropagation()}>
        <div className="prompt-viewer-header">
          <h3>{player.Player}'s Configuration</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {loading && <div className="loading">Loading configuration...</div>}

        {error && <div className="error">{error}</div>}

        {config && !loading && (
          <div className="prompt-viewer-content">
            {/* Agent 0 */}
            <div className="agent-section">
              <h4>Agent 0 (Primary)</h4>
              <div className="model-info">
                <strong>Provider:</strong> {config.agent0?.model?.provider || 'N/A'}
                <br />
                <strong>Model:</strong> {config.agent0?.model?.name || 'N/A'}
              </div>

              <div className="prompt-section">
                <h5>System Prompt</h5>
                <pre className="prompt-text">
                  {config.agent0?.prompts?.system_prompt || 'No system prompt available'}
                </pre>
              </div>

              <div className="prompt-section">
                <h5>Step-wise Prompt</h5>
                <pre className="prompt-text">
                  {config.agent0?.prompts?.step_wise_prompt || 'No step-wise prompt available'}
                </pre>
              </div>
            </div>

            {/* Agent 1 */}
            {config.agent1 && (
              <div className="agent-section">
                <h4>Agent 1 (Opponent)</h4>
                <div className="model-info">
                  <strong>Provider:</strong> {config.agent1?.model?.provider || 'N/A'}
                  <br />
                  <strong>Model:</strong> {config.agent1?.model?.name || 'N/A'}
                </div>

                <div className="prompt-section">
                  <h5>System Prompt</h5>
                  <pre className="prompt-text">
                    {config.agent1?.prompts?.system_prompt || 'No system prompt available'}
                  </pre>
                </div>

                <div className="prompt-section">
                  <h5>Step-wise Prompt</h5>
                  <pre className="prompt-text">
                    {config.agent1?.prompts?.step_wise_prompt || 'No step-wise prompt available'}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default PromptViewer
