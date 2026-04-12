// =============================================================================
// Task 2 | API Automation: Pokémon Details Validation
// Endpoint: GET /pokemon/{id}
// IDs under test: 1 (Bulbasaur), 25 (Pikachu), 15 (Beedrill)
// =============================================================================

const BASE_URL = Cypress.env('pokeApiBaseUrl') || 'https://pokeapi.co/api/v2';

// ---------------------------------------------------------------------------
// Shared schema validator – reused for all three Pokémon
// ---------------------------------------------------------------------------
const validatePokemonSchema = (body) => {
  // Top-level identity fields
  expect(body).to.have.property('id').that.is.a('number');
  expect(body).to.have.property('name').that.is.a('string').and.not.empty;
  expect(body).to.have.property('base_experience').that.is.a('number');
  expect(body).to.have.property('height').that.is.a('number');
  expect(body).to.have.property('weight').that.is.a('number');
  expect(body).to.have.property('is_default').that.is.a('boolean');
  expect(body).to.have.property('order').that.is.a('number');

  // Abilities array
  expect(body.abilities).to.be.an('array').and.have.length.greaterThan(0);
  body.abilities.forEach((entry) => {
    expect(entry).to.have.property('ability');
    expect(entry.ability).to.have.all.keys('name', 'url');
    expect(entry).to.have.property('is_hidden').that.is.a('boolean');
    expect(entry).to.have.property('slot').that.is.a('number');
  });

  // Stats array – every Pokémon has exactly 6 base stats
  expect(body.stats).to.be.an('array').and.have.length(6);
  body.stats.forEach((stat) => {
    expect(stat).to.have.property('base_stat').that.is.a('number').and.greaterThan(0);
    expect(stat).to.have.property('effort').that.is.a('number');
    expect(stat.stat).to.have.all.keys('name', 'url');
  });

  // Types array
  expect(body.types).to.be.an('array').and.have.length.greaterThan(0);
  body.types.forEach((entry) => {
    expect(entry).to.have.property('slot').that.is.a('number');
    expect(entry.type).to.have.all.keys('name', 'url');
  });

  // Moves array
  expect(body.moves).to.be.an('array').and.have.length.greaterThan(0);
  body.moves[0].move && expect(body.moves[0].move).to.have.all.keys('name', 'url');

  // Sprites object
  expect(body.sprites).to.be.an('object');
  expect(body.sprites).to.have.property('front_default');

  // Species reference
  expect(body.species).to.have.all.keys('name', 'url');
};

// ---------------------------------------------------------------------------
// Per-Pokémon expected values
// ---------------------------------------------------------------------------
const EXPECTED = {
  1: {
    name:            'bulbasaur',
    baseExperience:  64,
    height:          7,
    weight:          69,
    primaryType:     'grass',
    secondaryType:   'poison',
    hpBaseStat:      45,
  },
  25: {
    name:            'pikachu',
    baseExperience:  112,
    height:          4,
    weight:          60,
    primaryType:     'electric',
    secondaryType:   null,    // single-type Pokémon
    hpBaseStat:      35,
  },
  15: {
    name:            'beedrill',
    baseExperience:  178,
    height:          10,
    weight:          295,
    primaryType:     'bug',
    secondaryType:   'poison',
    hpBaseStat:      65,
  },
};

// ---------------------------------------------------------------------------
// Spec
// ---------------------------------------------------------------------------
describe('PokeAPI – Pokémon Details | GET /pokemon/{id}', () => {

  // ── Run the same schema + data checks for each required ID ─────────────────
  [1, 25, 15].forEach((id) => {
    const expected = EXPECTED[id];

    describe(`Pokémon ID: ${id} (${expected.name})`, () => {

      let response;

      before(() => {
        cy.request(`${BASE_URL}/pokemon/${id}`).then((res) => {
          response = res;
        });
      });

      // HTTP contract
      it('should return HTTP 200', () => {
        expect(response.status).to.eq(200);
      });

      it('should return JSON content-type', () => {
        expect(response.headers['content-type']).to.include('application/json');
      });

      // Full schema validation
      it('should conform to the full Pokémon schema', () => {
        validatePokemonSchema(response.body);
      });

      // Identity
      it(`should have id = ${id}`, () => {
        expect(response.body.id).to.eq(id);
      });

      it(`should have name = "${expected.name}"`, () => {
        expect(response.body.name).to.eq(expected.name);
      });

      // Physical attributes
      it(`should have base_experience = ${expected.baseExperience}`, () => {
        expect(response.body.base_experience).to.eq(expected.baseExperience);
      });

      it(`should have height = ${expected.height}`, () => {
        expect(response.body.height).to.eq(expected.height);
      });

      it(`should have weight = ${expected.weight}`, () => {
        expect(response.body.weight).to.eq(expected.weight);
      });

      // Typing
      it(`should have primary type "${expected.primaryType}"`, () => {
        const types = response.body.types.map((t) => t.type.name);
        expect(types).to.include(expected.primaryType);
      });

      if (expected.secondaryType) {
        it(`should have secondary type "${expected.secondaryType}"`, () => {
          const types = response.body.types.map((t) => t.type.name);
          expect(types).to.include(expected.secondaryType);
        });
      } else {
        it('should be a single-type Pokémon', () => {
          expect(response.body.types).to.have.length(1);
        });
      }

      // Stats
      it(`should have HP base stat of ${expected.hpBaseStat}`, () => {
        const hp = response.body.stats.find((s) => s.stat.name === 'hp');
        expect(hp).to.exist;
        expect(hp.base_stat).to.eq(expected.hpBaseStat);
      });

      it('should have exactly 6 stats', () => {
        expect(response.body.stats).to.have.length(6);
      });

      // Sprites
      it('should have a front_default sprite URL', () => {
        expect(response.body.sprites.front_default)
          .to.be.a('string')
          .and.include('https://');
      });

      // Moves
      it('should have at least one move', () => {
        expect(response.body.moves.length).to.be.greaterThan(0);
      });

      // Abilities
      it('should have at least one ability', () => {
        expect(response.body.abilities.length).to.be.greaterThan(0);
      });

      // Species link
      it('should include a species reference matching its name', () => {
        expect(response.body.species.name).to.eq(expected.name);
        expect(response.body.species.url).to.include(`/pokemon-species/${id}/`);
      });
    });
  });

  // ── Cross-ID Consistency Checks ─────────────────────────────────────────────
  describe('Cross-ID Data Consistency', () => {
    it('should return distinct names for IDs 1, 25, and 15', () => {
      const requests = [1, 25, 15].map((id) =>
        cy.request(`${BASE_URL}/pokemon/${id}`).then((r) => r.body.name)
      );

      cy.wrap(Promise.all(
        [1, 25, 15].map((id) =>
          fetch(`${BASE_URL}/pokemon/${id}`).then((r) => r.json()).then((b) => b.name)
        )
      )).then((names) => {
        const unique = [...new Set(names)];
        expect(unique).to.have.length(3);
      });
    });

    it('should return matching data whether queried by ID or by name', () => {
      cy.request(`${BASE_URL}/pokemon/1`).then((byId) => {
        cy.request(`${BASE_URL}/pokemon/bulbasaur`).then((byName) => {
          expect(byId.body.id).to.eq(byName.body.id);
          expect(byId.body.name).to.eq(byName.body.name);
          expect(byId.body.weight).to.eq(byName.body.weight);
        });
      });
    });

    it('each pokémon URL in the list response should resolve to the correct detail', () => {
      // Pull the list and follow the URL for the first 3 items
      cy.request(`${BASE_URL}/pokemon?limit=3`).then(({ body }) => {
        body.results.forEach((item, i) => {
          cy.request(item.url).then(({ body: detail }) => {
            expect(detail.name).to.eq(item.name);
          });
        });
      });
    });
  });

  // ── Error Handling ──────────────────────────────────────────────────────────
  describe('Error Handling', () => {
    it('should return 404 for a non-existent ID', () => {
      cy.request({
        url:                `${BASE_URL}/pokemon/999999`,
        failOnStatusCode:   false,
      }).its('status').should('eq', 404);
    });

    it('should return 404 for a non-existent name', () => {
      cy.request({
        url:                `${BASE_URL}/pokemon/notarealmon`,
        failOnStatusCode:   false,
      }).its('status').should('eq', 404);
    });

    it('should return a meaningful error body for invalid ID', () => {
      cy.request({
        url:                `${BASE_URL}/pokemon/999999`,
        failOnStatusCode:   false,
      }).then(({ body, status }) => {
        expect(status).to.eq(404);
        // PokeAPI returns a plain text "Not Found" string for 404s
        expect(body).to.satisfy(
          (b) => typeof b === 'string' || typeof b === 'object',
          'body should exist'
        );
      });
    });
  });
});
