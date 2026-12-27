# Game concept

Santa's Chimney Rush is an endless 2D Christmas flying arcade game. Santa controls vertical movement while flying through a magical, illustrated Christmas night.

Gifts are independently released projectiles. Chimneys are delivery targets, not obstacles; successful deliveries increase the score. Physical obstacles can collide with Santa. Difficulty gradually increases over time.

## Delivery and failure rules

Each gift can resolve only once: it is either delivered through a chimney opening or counted as a miss when it lands on a rooftop or leaves the playable area. Misses are tracked independently and emit `gift-missed`. The player has an allowance of five misses; the sixth emits `game-over`. Successful deliveries do not use the allowance.

A collision between Santa and a physical obstacle, such as a bird or airborne obstacle, will immediately end the run regardless of the remaining miss allowance. Houses, chimneys, smoke, and decorative scenery are not physical obstacles.

## Visual direction

Use a magical, illustrated Christmas night style. Request exact specifications for missing visual assets before creating or integrating them.
