<?php

declare(strict_types=1);

use App\Billing\Themes\ThemeAccess;
use App\Models\Category;
use App\Models\Domain;
use App\Models\Identity;
use App\Models\Order;
use App\Models\Product;
use App\Models\StorePage;
use App\Models\Tenant;
use App\Models\Theme;
use App\Models\User;
use App\Themes\Store\TeknoStoreDesign;
use Laravel\Sanctum\Sanctum;

// Same helpers as StoreDesignTest (defined once, whichever file loads first).
if (! function_exists('designOwner')) {
    function designOwner(string $plan = 'pro'): User
    {
        $tenant = Tenant::factory()->onPlan($plan)->create();
        $user = User::factory()->for($tenant)->create();
        Domain::factory()->for($tenant)->create(['host' => 'design-'.$tenant->id.'.localhost', 'active_host' => 'design-'.$tenant->id.'.localhost']);
        asTenant($tenant, fn () => Identity::factory()->default()->create());
        Sanctum::actingAs($user->fresh(['tenant']));

        return $user;
    }

    function designDraft(array $changes = []): array
    {
        return array_replace_recursive(test()->getJson('/api/v1/dashboard/store/design')->assertOk()->json('data.draft'), $changes);
    }

    function saveDesign(array $draft, ?int $version = null)
    {
        $version ??= test()->getJson('/api/v1/dashboard/store/design')->json('data.version');

        return test()->putJson('/api/v1/dashboard/store/design', ['draft' => $draft, 'version' => $version]);
    }
}

/** A store owner on «تيكنو» (bought), in the Builder. */
function teknoOwner(): User
{
    $owner = designOwner();
    app(ThemeAccess::class)->grant($owner->tenant, TeknoStoreDesign::KEY, 'purchase', null, 99000);
    test()->getJson('/api/v1/dashboard/store/design')->assertOk();
    test()->putJson('/api/v1/dashboard/store', ['theme_key' => TeknoStoreDesign::KEY])->assertOk();

    return $owner;
}

const TEKNO_NONE = ['type' => 'none', 'target_id' => null, 'url' => null];
const TEKNO_ALL = ['type' => 'all_products', 'target_id' => null, 'url' => null];

/** A slide of the opening as the Builder sends it. */
function tkSlide(array $changes = []): array
{
    return [...['kicker' => null, 'title' => 'لابتوب', 'highlight' => null, 'subtitle' => null, 'media_id' => null, 'chips' => [], 'product_id' => null, 'button_label' => 'اشتري', 'link' => TEKNO_ALL, 'second_label' => null, 'second_link' => TEKNO_NONE], ...$changes];
}

function tkDeal(array $changes = []): array
{
    return [...['kicker' => null, 'product_id' => null, 'title' => null, 'chips' => null, 'ends' => 'midnight', 'ends_at' => null, 'stock_start' => null, 'button_label' => 'الحق العرض', 'show_installment' => true], ...$changes];
}

it('switches a store that bought «تيكنو» to its electronics starter design, its section types and its settings', function () {
    teknoOwner();

    $res = $this->getJson('/api/v1/dashboard/store/design')->assertOk()
        ->assertJsonPath('data.theme.key', 'tekno_store')
        ->assertJsonPath('data.theme.section_types', TeknoStoreDesign::SECTION_TYPES)
        ->assertJsonPath('data.theme.settings_groups', ['look', 'header', 'footer', 'general', 'mega_menu', 'product_card', 'installments', 'product_page', 'listing', 'cart'])
        ->assertJsonPath('data.draft.settings.product_page.promises.0', ['icon' => 'badge-check', 'text' => 'ضمان الوكيل سنتين'])
        ->assertJsonPath('data.draft.settings.product_page.box_table', 'في العلبة')
        ->assertJsonPath('data.draft.settings.listing.spec_filters', true)
        ->assertJsonPath('data.draft.settings.cart.order_notes', false)
        ->assertJsonPath('data.draft.settings.colors.primary', '#2563eb')
        ->assertJsonPath('data.draft.settings.colors.dark', '#0f1a2e')
        ->assertJsonPath('data.draft.settings.colors.deal', '#a3e635')
        ->assertJsonPath('data.draft.settings.header.search_categories', true)
        ->assertJsonPath('data.draft.settings.header.hotline', null)
        ->assertJsonPath('data.draft.settings.product_card.badge_label', 'الحالة')
        ->assertJsonPath('data.draft.settings.installments.months', [6, 12, 18, 24])
        ->assertJsonPath('data.draft.settings.installments.card_months', 12)
        ->assertJsonPath('data.draft.settings.mega_menu', ['enabled' => true, 'items' => []]);
    $sections = $res->json('data.draft.sections');
    expect(array_column($sections, 'type'))->toBe(['tech_hero', 'features', 'categories', 'product_tabs', 'installments', 'brands', 'services', 'testimonials'])
        ->and(count($sections[1]['props']['items']))->toBe(5)
        ->and(array_column($sections[3]['props']['tabs'], 'source'))->toBe(['best_sellers', 'latest', 'offers'])
        // The brands wait hidden for the merchant's own.
        ->and($sections[4]['props']['product_id'])->toBeNull()
        ->and($sections[5]['visible'])->toBeFalse()
        ->and($res->json('data.data.links'))->toHaveKeys([$sections[0]['id'].':0', $sections[0]['id'].':0:second', $sections[0]['id'].':tile:1'])
        ->and($res->json('data.data.links')[$sections[0]['id'].':tile:0'])->toBe('/products?q='.rawurlencode('سماعات'));

    // The starter design saves as it is.
    saveDesign(designDraft())->assertOk();
});

it('refuses «تيكنو» to a store that did not buy it', function () {
    designOwner();
    $this->getJson('/api/v1/dashboard/store/design')->assertOk();
    $this->putJson('/api/v1/dashboard/store', ['theme_key' => TeknoStoreDesign::KEY])->assertStatus(422);
});

it('saves its sections and sends what they show: real prices, the deal product, best sellers, links and the mega menu', function () {
    $owner = teknoOwner();
    [$laptops, $student, $laptop, $watch, $help] = asTenant($owner, function () {
        $laptops = Category::query()->create(['name' => 'لابتوبات', 'slug' => 'laptops', 'depth' => 0, 'position' => 0, 'is_visible' => true]);
        $student = Category::query()->create(['name' => 'لابتوبات الطلبة', 'slug' => 'student', 'parent_id' => $laptops->id, 'depth' => 1, 'position' => 0, 'is_visible' => true]);
        $laptop = Product::factory()->create(['name' => 'لابتوب 14', 'slug' => 'laptop-14', 'in_store' => true, 'price' => '24999.00', 'compare_at_price' => '27500.00']);
        $watch = Product::factory()->create(['name' => 'ساعة ذكية', 'in_store' => true, 'price' => '2599.00', 'stock_mode' => Product::STOCK_PRODUCT, 'stock' => 14]);
        $mouse = Product::factory()->create(['name' => 'ماوس', 'in_store' => true]);
        // The mouse sold more than the laptop.
        $order = Order::factory()->create();
        $order->items()->create(['product_id' => $mouse->id, 'product_name' => 'ماوس', 'unit_price' => '450.00', 'quantity' => 5, 'line_total' => '2250.00']);
        $order->items()->create(['product_id' => $laptop->id, 'product_name' => 'لابتوب', 'unit_price' => '24999.00', 'quantity' => 1, 'line_total' => '24999.00']);
        $help = StorePage::query()->create(['title' => 'الضمان والصيانة', 'slug' => 'warranty', 'body' => 'سنتين', 'is_published' => true]);

        return [$laptops, $student, $laptop, $watch, $help];
    });
    $draft = designDraft();
    $draft['settings']['header']['hotline'] = '19999';
    $draft['settings']['footer']['help_links'] = [$help->id];
    $draft['settings']['mega_menu']['items'] = [[
        'category_id' => $laptops->id,
        'columns' => [['title' => 'حسب الاستخدام', 'links' => [['label' => 'للدراسة', 'link' => ['type' => 'category', 'target_id' => $student->id, 'url' => null]], ['label' => 'للجيمنج', 'link' => ['type' => 'search', 'target_id' => null, 'url' => 'جيمنج']]]]],
        'promo' => ['media_id' => null, 'title' => 'لابتوبات الطلبة', 'text' => 'خصم لحد 20%', 'link' => ['type' => 'category', 'target_id' => $student->id, 'url' => null]],
    ]];
    $draft['settings']['installments']['months'] = [24, 6, 12];
    $draft['sections'] = [
        ['id' => 'techhero001', 'type' => 'tech_hero', 'visible' => true, 'props' => [
            'slides' => [tkSlide(['product_id' => $laptop->id, 'chips' => ['Core i5', '16GB'], 'second_label' => 'المواصفات', 'second_link' => ['type' => 'product', 'target_id' => $laptop->id, 'url' => null]])],
            'tiles' => [['media_id' => null, 'kicker' => 'سماعات', 'title' => 'صوت نقي', 'text' => 'من 1,499 ج.م', 'color' => '#0E7490', 'link' => ['type' => 'category', 'target_id' => $laptops->id, 'url' => null]]],
        ]],
        ['id' => 'dealofday01', 'type' => 'deal_of_day', 'visible' => true, 'props' => tkDeal(['product_id' => $watch->id, 'chips' => ['GPS'], 'stock_start' => 50, 'ends' => 'date', 'ends_at' => '2026-12-31T23:00:00+02:00'])],
        ['id' => 'tabs0000001', 'type' => 'product_tabs', 'visible' => true, 'props' => ['title' => 'اختار جهازك', 'description' => null, 'limit' => 10, 'tabs' => [['label' => 'الأكثر مبيعًا', 'source' => 'best_sellers', 'category_id' => null, 'product_ids' => []]], 'kicker' => 'الأكثر طلبًا']],
        ['id' => 'features001', 'type' => 'features', 'visible' => true, 'props' => ['title' => null, 'items' => array_map(fn ($icon) => ['icon' => $icon, 'title' => 'ميزة', 'text' => null], ['badge-check', 'return', 'tag', 'truck', 'wrench'])]],
        ['id' => 'services001', 'type' => 'services', 'visible' => true, 'props' => ['title' => 'الضمان', 'items' => [['icon' => 'headset', 'title' => 'دعم فني', 'text' => '<b>واتساب</b>'], ['icon' => 'wrench', 'title' => 'صيانة', 'text' => null]]]],
        ['id' => 'brands00001', 'type' => 'brands', 'visible' => true, 'props' => ['title' => null, 'items' => [['media_id' => null, 'name' => 'NOVA', 'link' => TEKNO_NONE], ['media_id' => null, 'name' => 'ZENTRO', 'link' => TEKNO_NONE]]]],
        ['id' => 'reviews0001', 'type' => 'testimonials', 'visible' => true, 'props' => ['title' => 'آراء العملاء', 'source' => 'manual', 'items' => [['name' => 'أحمد · القاهرة', 'rating' => 5, 'text' => 'ممتاز', 'product' => 'لابتوب 14"']]]],
    ];
    saveDesign($draft)->assertOk();

    $res = $this->getJson('/api/v1/dashboard/store/design')->assertOk();
    $links = $res->json('data.data.links');
    $products = $res->json('data.data.products');
    $saved = $res->json('data.draft');
    expect($saved['settings']['installments']['months'])->toBe([6, 12, 24])
        ->and($saved['settings']['header']['hotline'])->toBe('19999')
        ->and($saved['sections'][0]['props']['tiles'][0]['color'])->toBe('#0e7490')
        ->and($saved['sections'][1]['props']['ends_at'])->toBe('2026-12-31T21:00:00Z')
        ->and($saved['sections'][2]['props']['kicker'])->toBe('الأكثر طلبًا')
        ->and($saved['sections'][4]['props']['items'][0]['text'])->toBe('واتساب')
        ->and($saved['sections'][6]['props']['items'][0]['product'])->toBe('لابتوب 14"')
        // The slide's price is the product's, never typed.
        ->and($products['techhero001:0'][0]['price'])->toEqual(24999)
        ->and($products['techhero001:0'][0]['compare_at_price'])->toEqual(27500)
        ->and($links['techhero001:0:second'])->toBe('/products/laptop-14')
        ->and($links['techhero001:tile:0'])->toBe('/categories/laptops')
        ->and($products['dealofday01'][0]['name'])->toBe('ساعة ذكية')
        ->and($products['dealofday01'][0]['max_quantity'])->toBe(14)
        ->and(array_column($products['tabs0000001:0'], 'name'))->toBe(['ماوس', 'لابتوب 14', 'ساعة ذكية'])
        ->and($links['mega:0:0:0'])->toBe('/categories/student')
        ->and($links['mega:0:0:1'])->toBe('/products?q='.rawurlencode('جيمنج'))
        ->and($links['mega:0:promo'])->toBe('/categories/student')
        ->and($res->json('data.data.pages'))->toBe([['id' => $help->id, 'title' => 'الضمان والصيانة', 'slug' => 'warranty']]);
});

it('checks its sections and settings', function () {
    $owner = teknoOwner();
    $laptop = asTenant($owner, fn () => Product::factory()->create(['in_store' => true]));
    [$foreignProduct, $foreignCategory, $foreignPage] = asTenant(Tenant::factory()->create(), fn () => [
        Product::factory()->create(),
        Category::query()->create(['name' => 'غريب', 'slug' => 'x', 'depth' => 0, 'position' => 0, 'is_visible' => true]),
        StorePage::query()->create(['title' => 'غريبة', 'slug' => 'x', 'body' => 'x', 'is_published' => true]),
    ]);
    $draft = designDraft();
    $draft['settings']['colors']['deal'] = 'lime';
    $draft['settings']['header']['hotline'] = 'call me';
    $draft['settings']['footer']['help_links'] = [$foreignPage->id];
    $draft['settings']['mega_menu']['items'] = [['category_id' => $foreignCategory->id, 'columns' => [['title' => '', 'links' => []]], 'promo' => ['media_id' => null, 'title' => '', 'text' => null, 'link' => ['type' => 'url', 'target_id' => null, 'url' => 'javascript:alert(1)']]]];
    $draft['settings']['product_card']['low_stock'] = 50;
    $draft['settings']['installments']['months'] = [6, 5];
    $draft['settings']['installments']['card_months'] = 36;
    $draft['settings']['installments']['interest_percent'] = 150;
    $draft['sections'] = [
        ['id' => 'techhero001', 'type' => 'tech_hero', 'visible' => true, 'props' => ['slides' => [], 'tiles' => []]],
        ['id' => 'techhero002', 'type' => 'tech_hero', 'visible' => true, 'props' => ['slides' => [tkSlide(['title' => '', 'product_id' => $foreignProduct->id, 'chips' => ['a', 'b', 'c', 'd', 'e']])], 'tiles' => [['media_id' => null, 'kicker' => null, 'title' => 'x', 'text' => null, 'color' => 'blue', 'link' => TEKNO_NONE]]]],
        ['id' => 'dealofday01', 'type' => 'deal_of_day', 'visible' => true, 'props' => tkDeal(['ends' => 'date'])],
        ['id' => 'dealofday02', 'type' => 'deal_of_day', 'visible' => true, 'props' => tkDeal(['product_id' => $laptop->id, 'ends' => 'tomorrow', 'button_label' => ''])],
        ['id' => 'features001', 'type' => 'features', 'visible' => true, 'props' => ['title' => null, 'items' => array_fill(0, 6, ['icon' => 'rocket', 'title' => 'x', 'text' => null])]],
        ['id' => 'brands00001', 'type' => 'brands', 'visible' => true, 'props' => ['title' => null, 'items' => [['media_id' => null, 'name' => null, 'link' => TEKNO_NONE], ['media_id' => null, 'name' => 'GRID', 'link' => TEKNO_NONE]]]],
        ['id' => 'services001', 'type' => 'services', 'visible' => true, 'props' => ['title' => null, 'items' => [['icon' => 'wrench', 'title' => 'x', 'text' => null]]]],
        // Another theme's section is not «تيكنو»'s.
        ['id' => 'glowhero001', 'type' => 'glow_hero', 'visible' => true, 'props' => []],
    ];

    saveDesign($draft)->assertStatus(422)->assertJsonValidationErrors([
        'draft.settings.colors.deal', 'draft.settings.header.hotline', 'draft.settings.footer.help_links.0',
        'draft.settings.mega_menu.items.0.category_id', 'draft.settings.mega_menu.items.0.columns.0.title', 'draft.settings.mega_menu.items.0.columns.0.links',
        'draft.settings.mega_menu.items.0.promo.title', 'draft.settings.mega_menu.items.0.promo.link.url',
        'draft.settings.product_card.low_stock',
        'draft.settings.installments.months.1', 'draft.settings.installments.card_months', 'draft.settings.installments.interest_percent',
        'draft.sections.0.props.slides',
        'draft.sections.1.props.slides.0.title', 'draft.sections.1.props.slides.0.product_id', 'draft.sections.1.props.slides.0.chips', 'draft.sections.1.props.tiles.0.color',
        'draft.sections.2.props.product_id', 'draft.sections.2.props.ends_at',
        'draft.sections.3.props.ends', 'draft.sections.3.props.button_label',
        'draft.sections.4.props.items', 'draft.sections.4.props.items.0.icon',
        'draft.sections.5.props.items.0.name',
        'draft.sections.6.props.items',
        'draft.sections.7.type',
    ]);
});

it('lets another theme\'s brands be names only too', function () {
    // «رواق» offers brands too: a brand without a logo is its name.
    $owner = designOwner();
    app(ThemeAccess::class)->grant($owner->tenant, 'rawaq_store', 'purchase', null, 99000);
    $this->getJson('/api/v1/dashboard/store/design')->assertOk();
    $this->putJson('/api/v1/dashboard/store', ['theme_key' => 'rawaq_store'])->assertOk();
    $draft = designDraft();
    $draft['sections'] = [['id' => 'brands00001', 'type' => 'brands', 'visible' => true, 'props' => ['title' => null, 'items' => [['media_id' => null, 'name' => 'NOVA', 'link' => TEKNO_NONE], ['media_id' => null, 'name' => 'GRID', 'link' => TEKNO_NONE]]]]];
    saveDesign($draft)->assertOk();
    expect($this->getJson('/api/v1/dashboard/store/design')->json('data.draft.sections.0.props.items.0'))->toBe(['media_id' => null, 'name' => 'NOVA', 'link' => TEKNO_NONE]);
});

it('keeps its product page, category pages and cart settings, reads their defaults for a design saved before them, and checks them', function () {
    teknoOwner();
    $draft = designDraft();
    // A design saved before stage T2 had none of the three groups.
    unset($draft['settings']['product_page'], $draft['settings']['listing'], $draft['settings']['cart']);
    saveDesign($draft)->assertOk();
    $saved = $this->getJson('/api/v1/dashboard/store/design')->assertOk()->json('data.draft.settings');
    expect($saved['product_page'])->toBe(TeknoStoreDesign::pageDefaults())
        ->and($saved['listing'])->toBe(TeknoStoreDesign::LISTING_DEFAULTS)
        ->and($saved['cart'])->toBe(TeknoStoreDesign::CART_DEFAULTS);

    $draft = designDraft();
    $draft['settings']['product_page'] = [...$draft['settings']['product_page'], 'brand_label' => null, 'promises' => [['icon' => 'headset', 'text' => ' <b>دعم فني</b> ']], 'delivery' => false];
    $draft['settings']['listing']['spec_filters'] = false;
    $draft['settings']['cart']['order_notes'] = true;
    saveDesign($draft)->assertOk();
    $saved = $this->getJson('/api/v1/dashboard/store/design')->json('data.draft.settings');
    expect($saved['product_page']['brand_label'])->toBeNull()
        ->and($saved['product_page']['model_label'])->toBe('الموديل')
        ->and($saved['product_page']['promises'])->toBe([['icon' => 'headset', 'text' => 'دعم فني']])
        ->and($saved['product_page']['delivery'])->toBeFalse()
        ->and($saved['listing']['spec_filters'])->toBeFalse()
        ->and($saved['cart']['order_notes'])->toBeTrue();

    $draft = designDraft();
    $draft['settings']['product_page']['promises'] = array_fill(0, 4, ['icon' => 'rocket', 'text' => '']);
    $draft['settings']['product_page']['box_table'] = str_repeat('ب', 61);
    $draft['settings']['listing']['columns_desktop'] = 9;
    $draft['settings']['listing']['spec_filters'] = 'maybe';
    $draft['settings']['cart']['suggestions'] = 'random';
    saveDesign($draft)->assertStatus(422)->assertJsonValidationErrors([
        'draft.settings.product_page.promises', 'draft.settings.product_page.promises.0.icon', 'draft.settings.product_page.promises.0.text',
        'draft.settings.product_page.box_table', 'draft.settings.listing.columns_desktop', 'draft.settings.listing.spec_filters', 'draft.settings.cart.suggestions',
    ]);
});

it('saves its stage T3 sections and sends what they show: each model\'s products, the compared rows, the bundle and the example', function () {
    $owner = teknoOwner();
    [$cases, $laptop, $air, $mouse, $case, $charger] = asTenant($owner, function () {
        $cases = Category::query()->create(['name' => 'جرابات', 'slug' => 'cases', 'depth' => 0, 'position' => 0, 'is_visible' => true]);
        $laptop = Product::factory()->create(['name' => 'لابتوب برو', 'in_store' => true, 'price' => '24999.00']);
        $air = Product::factory()->create(['name' => 'لابتوب إير', 'in_store' => true, 'price' => '19999.00']);
        $mouse = Product::factory()->create(['name' => 'ماوس', 'in_store' => true, 'price' => '450.00', 'compare_at_price' => '600.00']);
        $case = Product::factory()->create(['name' => 'جراب', 'in_store' => true]);
        $charger = Product::factory()->create(['name' => 'شاحن', 'in_store' => true]);
        $case->categories()->attach($cases->id);
        foreach ([[$laptop, 'Core i5', '16GB'], [$air, 'Core i7', null]] as [$p, $cpu, $ram]) {
            $table = $p->specTables()->create(['name' => 'الأداء', 'position' => 0]);
            $table->rows()->create(['label' => 'المعالج', 'value' => $cpu, 'position' => 0]);
            if ($ram) {
                $table->rows()->create(['label' => 'الرامات', 'value' => $ram, 'position' => 1]);
            }
        }

        return [$cases, $laptop, $air, $mouse, $case, $charger];
    });
    $draft = designDraft();
    $draft['sections'] = [
        ['id' => 'finder00001', 'type' => 'device_finder', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'لاقي الإكسسوار', 'text' => null, 'type_label' => 'النوع', 'types' => ['جرابات'], 'brands' => [
            ['name' => 'نوفا', 'models' => [['name' => 'نوفا X 12', 'product_ids' => [$charger->id, $case->id], 'link' => ['type' => 'category', 'target_id' => $cases->id, 'url' => null]]]],
        ]]],
        ['id' => 'compare0001', 'type' => 'compare_table', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'قارن', 'product_ids' => [$laptop->id, $air->id], 'recommended_id' => $air->id, 'rows' => [['label' => 'المعالج', 'best_id' => $air->id]], 'show_price' => true, 'show_add' => true]],
        ['id' => 'together001', 'type' => 'buy_together', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'كمّل جهازك', 'product_id' => $laptop->id, 'accessory_ids' => [$mouse->id, $charger->id], 'button_label' => 'أضف التلاتة للسلة']],
        ['id' => 'install0001', 'type' => 'installments', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'قسّط', 'text' => null, 'product_id' => null, 'providers' => ['valU'], 'note' => null]],
        ['id' => 'tradein0001', 'type' => 'trade_in', 'visible' => true, 'props' => ['kicker' => 'Trade-in', 'title' => 'بدّل جهازك', 'text' => null, 'steps' => ['ابعت', 'نقيّم', 'خصم'], 'device_types' => ['موبايل', 'لابتوب'], 'conditions' => ['ممتاز', 'كويس'], 'button_label' => 'ابعت على واتساب']],
    ];
    saveDesign($draft)->assertOk();

    $data = $this->getJson('/api/v1/dashboard/store/design')->assertOk()->json('data.data');
    expect(array_column($data['products']['finder00001:0:0'], 'name'))->toBe(['شاحن', 'جراب'])
        ->and($data['links']['finder00001:0:0'])->toBe('/categories/cases')
        ->and($data['product_categories'][(string) $case->id])->toBe(['جرابات'])
        ->and($data['product_categories'][(string) $charger->id])->toBe([])
        ->and(array_column($data['compare']['compare0001']['rows'], 'label'))->toBe(['المعالج', 'الرامات'])
        ->and($data['compare']['compare0001']['rows'][1]['values'][(string) $air->id])->toBeNull()
        ->and(array_column($data['products']['together001'], 'name'))->toBe(['لابتوب برو', 'ماوس', 'شاحن'])
        // No product picked: the newest one is the example.
        ->and(array_column($data['products']['install0001'], 'id'))->toBe([$charger->id]);
});

it('checks its stage T3 sections', function () {
    $owner = teknoOwner();
    [$a, $b, $c] = asTenant($owner, fn () => [Product::factory()->create(['in_store' => true]), Product::factory()->create(['in_store' => true]), Product::factory()->create(['in_store' => true])]);
    $draft = designDraft();
    $draft['sections'] = [
        ['id' => 'finder00001', 'type' => 'device_finder', 'visible' => true, 'props' => ['kicker' => null, 'title' => '', 'text' => null, 'type_label' => null, 'types' => [], 'brands' => [['name' => 'نوفا', 'models' => [['name' => '', 'product_ids' => array_fill(0, 9, $a->id), 'link' => ['type' => 'url', 'target_id' => null, 'url' => 'javascript:x']]]]]]],
        ['id' => 'compare0001', 'type' => 'compare_table', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'قارن', 'product_ids' => [$a->id], 'recommended_id' => $c->id, 'rows' => [['label' => 'المعالج', 'best_id' => $c->id]], 'show_price' => true, 'show_add' => true]],
        ['id' => 'together001', 'type' => 'buy_together', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'كمّل', 'product_id' => $a->id, 'accessory_ids' => [$a->id, $b->id, $c->id, $b->id], 'button_label' => '']],
        ['id' => 'install0001', 'type' => 'installments', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'قسّط', 'text' => null, 'product_id' => null, 'providers' => array_fill(0, 7, 'x'), 'note' => null]],
        ['id' => 'tradein0001', 'type' => 'trade_in', 'visible' => true, 'props' => ['kicker' => null, 'title' => 'بدّل', 'text' => null, 'steps' => ['ابعت', 'نقيّم'], 'device_types' => [], 'conditions' => ['ممتاز'], 'button_label' => 'ابعت']],
    ];
    saveDesign($draft)->assertStatus(422)->assertJsonValidationErrors([
        'draft.sections.0.props.title', 'draft.sections.0.props.brands.0.models.0.name', 'draft.sections.0.props.brands.0.models.0.product_ids', 'draft.sections.0.props.brands.0.models.0.link.url',
        'draft.sections.1.props.product_ids', 'draft.sections.1.props.recommended_id', 'draft.sections.1.props.rows.0.best_id',
        'draft.sections.2.props.accessory_ids', 'draft.sections.2.props.accessory_ids.0', 'draft.sections.2.props.button_label',
        'draft.sections.3.props.providers',
        'draft.sections.4.props.steps', 'draft.sections.4.props.device_types',
    ]);
});

it('lists «تيكنو» once finished, with its final texts, on a database where it was hidden', function () {
    Theme::query()->whereKey('tekno_store')->update(['is_listed' => false, 'short_description' => 'قديم']);

    (require database_path('migrations/2026_12_21_100001_list_tekno_store_theme.php'))->up();

    $theme = Theme::query()->findOrFail('tekno_store');
    expect($theme->is_listed)->toBeTrue()
        ->and($theme->short_description)->toStartWith('متجر موبايلات ولابتوبات')
        ->and($theme->features)->toContain('مقارنة الأجهزة جنب بعض')
        ->and($theme->tags()->pluck('slug')->all())->toBe(['electronics']);
});
